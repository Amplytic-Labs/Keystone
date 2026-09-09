# Keystone Architecture — Data Flow & Conservation System

## App Start → Dashboard Data Flow

```mermaid
flowchart TD
    %% App Launch
    Launch[App Launch] --> Layout[app/_layout.tsx<br/>wraps in SessionProvider]
    Layout --> SP[SessionProvider.loadSession]

    %% SessionProvider
    SP --> |1 read| AG[account.get<br/>get currentUser]
    SP --> |1 read| TL[teams.list<br/>get user's teams]
    SP --> |1 read| TLM[teams.listMemberships<br/>get roles + membershipId]
    SP --> |3 reads in parallel| Batch[Promise.all:<br/>profile + company + prefs]

    AG --> |set user| Ctx[SessionContext]
    TL --> |set activeTenantId| Ctx
    TLM --> |set roles + membershipId| Ctx
    Batch --> |set profile, company,<br/>enabledFeatures| Ctx

    Ctx --> |loading=false| Welcome[app/index.tsx<br/>Welcome Screen]
    Welcome --> |user exists?| Redirect{user != null?}
    Redirect --> |Yes| TabsRoute[router.replace '/(tabs)']
    Redirect --> |No| Stay[Show welcome screen]

    %% Dashboard
    TabsRoute --> Dashboard[app/(tabs)/index.tsx<br/>Dashboard]
    Dashboard --> Hook1[useCachedQuery<br/>attendance_records]
    Dashboard --> Hook2[useCachedQuery<br/>leave_balances]
    Dashboard --> Hook3[useCachedQuery<br/>leave_requests]
    Dashboard --> Hook4[useCachedQuery<br/>notifications]
    Dashboard --> Hook5[useCachedQuery<br/>onboarding_cases]

    %% Hook flow
    subgraph HookFlow [useCachedQuery Flow — per hook]
        direction TB
        H1[Step 1: queryLocalCache<br/>Read from SQLite — 0 cloud reads] --> H2{Local has data?}
        H2 --> |Yes| H3[Show data instantly<br/>isLoading=false]
        H2 --> |No| H4[isLoading=true]
        H3 --> H5[Step 2: getSyncMeta<br/>Check TTL + reachedEnd]
        H4 --> H5
        H5 --> H6{Stale OR<br/>reachedEnd=false?}
        H6 --> |No — fresh + reachedEnd| H7[Skip cloud<br/>Serve from local only]
        H6 --> |Yes — need cloud| H8[Step 3: tablesDB.listRows<br/>Fetch 25 rows from cloud]
        H8 --> H9[Step 4: upsertRows<br/>Write to SQLite in transaction]
        H9 --> H10[Step 5: setSyncMeta<br/>Update last_sync_at + cursor]
        H10 --> H11[Step 6: setData<br/>Show fresh rows]
        H7 --> HEnd[Done — data displayed]
        H11 --> HEnd
    end

    Hook1 --> HookFlow
    Hook2 --> HookFlow
    Hook3 --> HookFlow
    Hook4 --> HookFlow
    Hook5 --> HookFlow

    %% Load More
    HEnd --> LM{User taps<br/>Load More?}
    LM --> |Yes| LMCheck{reachedCloudEnd?}
    LMCheck --> |Yes — cloud exhausted| LMLocal[Serve next 25<br/>from SQLite only<br/>0 cloud reads]
    LMCheck --> |No — more in cloud| LMCloud[Fetch next 25<br/>from cloud via cursor<br/>1 read + upsert]
    LMLocal --> HEnd
    LMCloud --> HEnd

    %% Pull to refresh
    HEnd --> PTR{User pulls<br/>to refresh?}
    PTR --> |Yes| Refetch[invalidateCacheForTable<br/>reset cursor + pagination<br/>setRefetchCounter++]
    Refetch --> H5

    style AG fill:#ff9,stroke:#333,stroke-width:2px
    style TL fill:#ff9,stroke:#333,stroke-width:2px
    style TLM fill:#ff9,stroke:#333,stroke-width:2px
    style Batch fill:#ff9,stroke:#333,stroke-width:2px
    style H1 fill:#9f9,stroke:#333,stroke-width:2px
    style H8 fill:#f96,stroke:#333,stroke-width:2px
    style LMLocal fill:#9f9,stroke:#333,stroke-width:2px
    style LMCloud fill:#f96,stroke:#333,stroke-width:2px
```

## Read/Write Conservation Summary

```mermaid
flowchart LR
    subgraph ColdStart [Cold Start — First Ever Launch]
        direction TB
        CS1[SessionProvider: 5 reads<br/>account + teams + memberships<br/>+ profile + company + prefs] --> CS2[Dashboard: 5 hooks<br/>× 1 cloud read each<br/>= 5 reads]
        CS2 --> CS3[Total: 10 reads<br/>+ 5 SQLite writes]
    end

    subgraph WarmStart [Warm Start — Within TTL]
        direction TB
        WS1[SessionProvider: 5 reads<br/>same as cold start] --> WS2[Dashboard: 5 hooks<br/>× 0 cloud reads<br/>all from SQLite]
        WS2 --> WS3[Total: 5 reads<br/>0 SQLite writes]
    end

    subgraph SecondLaunch [Second App Launch — After TTL Expired]
        direction TB
        SL1[SessionProvider: 5 reads] --> SL2[Dashboard: 5 hooks<br/>× 1 cloud read each<br/>but only fetches DELTA<br/>new rows since last sync]
        SL2 --> SL3[Total: 5-10 reads<br/>+ delta writes only]
    end

    ColdStart --> WarmStart --> SecondLaunch

    style CS3 fill:#f96,stroke:#333
    style WS3 fill:#9f9,stroke:#333
    style SL3 fill:#ff9,stroke:#333
```

## Local SQLite Architecture

```mermaid
erDiagram
    %% Appwrite mirror tables (61 total)
    companies ||--o{ users : "has"
    companies ||--o{ departments : "has"
    companies ||--o{ leave_types : "has"
    companies ||--o{ pay_grades : "has"
    users ||--o{ leave_requests : "owns"
    users ||--o{ payslips : "owns"
    users ||--o{ attendance_records : "owns"
    users ||--o{ notifications : "receives"

    companies {
        TEXT "$id" PK
        TEXT name
        TEXT plan_tier
        TEXT setup_status
        TEXT "$createdAt"
        TEXT "$updatedAt"
        INTEGER _cached_at
    }

    users {
        TEXT "$id" PK
        TEXT company_id FK
        TEXT full_name
        TEXT email
        TEXT employment_status
        TEXT "$createdAt"
        TEXT "$updatedAt"
        INTEGER _cached_at
    }

    leave_requests {
        TEXT "$id" PK
        TEXT company_id FK
        TEXT user_id FK
        TEXT start_date
        TEXT end_date
        TEXT "$createdAt"
        TEXT "$updatedAt"
        INTEGER _cached_at
    }

    payslips {
        TEXT "$id" PK
        TEXT company_id FK
        TEXT user_id FK
        INTEGER gross_pay
        INTEGER net_pay
        TEXT breakdown_json
        TEXT "$createdAt"
        TEXT "$updatedAt"
        INTEGER _cached_at
    }

    notifications {
        TEXT "$id" PK
        TEXT company_id FK
        TEXT target_user_id FK
        TEXT title
        TEXT body
        TEXT "$createdAt"
        TEXT "$updatedAt"
        INTEGER _cached_at
    }

    %% Sync metadata tables
    _sync_meta {
        TEXT table_name PK
        TEXT query_hash PK
        INTEGER last_sync_at
        TEXT last_cursor
        INTEGER reached_end
        INTEGER newest_updated_at
    }

    _local_pinned_announcements {
        TEXT user_id PK
        TEXT announcement_id PK
        INTEGER pinned_at
    }

    _cache_meta {
        TEXT key PK
        TEXT value
    }
```

## Pagination Flow — Load More Button

```mermaid
flowchart TD
    Start[Screen mounts] --> Fetch1[Fetch page 1<br/>25 rows from cloud]
    Fetch1 --> Show1[Display 25 rows<br/>Load More button visible]
    Show1 --> Tap1{User taps<br/>Load More?}
    Tap1 --> |No| Done1[Done — 1 cloud read total]
    Tap1 --> |Yes| Fetch2[Fetch page 2<br/>25 rows via cursorAfter]
    Fetch2 --> Show2[Display 50 rows<br/>Load More still visible]
    Show2 --> Tap2{User taps<br/>Load More?}
    Tap2 --> |No| Done2[Done — 2 cloud reads total]
    Tap2 --> |Yes| Fetch3[Fetch page 3<br/>25 rows via cursorAfter]
    Fetch3 --> Check3{Cloud returned<br/>< 25 rows?}
    Check3 --> |No| Show3[Display 75 rows<br/>Load More still visible]
    Check3 --> |Yes — cloud exhausted| Show3Local[Display 75 rows<br/>reachedCloudEnd=true]
    Show3Local --> Tap3{User taps<br/>Load More?}
    Tap3 --> |Yes| LocalFetch[Serve next 25<br/>from SQLite only<br/>0 cloud reads]
    Tap3 --> |No| Done3[Done — 3 cloud reads total]
    LocalFetch --> Tap3

    style Fetch1 fill:#f96,stroke:#333
    style Fetch2 fill:#f96,stroke:#333
    style Fetch3 fill:#f96,stroke:#333
    style LocalFetch fill:#9f9,stroke:#333
    style Done1 fill:#9f9,stroke:#333
    style Done2 fill:#9f9,stroke:#333
    style Done3 fill:#9f9,stroke:#333
```

## Table Classification — TTL Strategy

```mermaid
flowchart TD
    All[61 Appwrite Tables] --> Ref[REFERENCE_TABLES<br/>24h TTL<br/>Rarely change]
    All --> Hist[HISTORY_TABLES<br/>INSERT OR IGNORE<br/>Append-only, never updated]
    All --> Norm[NORMAL_TABLES<br/>5min TTL<br/>May be updated]

    Ref --> R1[companies]
    Ref --> R2[departments]
    Ref --> R3[locations]
    Ref --> R4[holidays]
    Ref --> R5[leave_types]
    Ref --> R6[pay_grades]
    Ref --> R7[salary_structures]
    Ref --> R8[pay_components]
    Ref --> R9[company_preferences]
    Ref --> R10[onboarding_templates]
    Ref --> R11[positions]

    Hist --> H1[payslips]
    Hist --> H2[payroll_runs]
    Hist --> H3[attendance_records]
    Hist --> H4[audit_logs]
    Hist --> H5[employment_history]
    Hist --> H6[leave_requests]
    Hist --> H7[expense_claims]
    Hist --> H8[salary_changes]
    Hist --> H9[recognitions]

    Norm --> N1[notifications]
    Norm --> N2[onboarding_cases]
    Norm --> N3[onboarding_tasks]
    Norm --> N4[leave_balances]
    Norm --> N5[goals]
    Norm --> N6[key_results]
    Norm --> N7[tickets]

    style Ref fill:#9f9,stroke:#333
    style Hist fill:#ff9,stroke:#333
    style Norm fill:#f96,stroke:#333
```
