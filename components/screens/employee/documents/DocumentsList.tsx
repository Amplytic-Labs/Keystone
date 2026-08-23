import React from "react";
import { View } from "react-native";
import DocumentCard from "./DocumentCard";
import { DOCUMENTS, type DocumentItem } from "./data";

type DocumentsListProps = {
  onDownloadPress?: (document: DocumentItem) => void;
  onMorePress?: (document: DocumentItem) => void;
};

const DocumentsList = ({ onDownloadPress, onMorePress }: DocumentsListProps) => {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 12 }}>
      {DOCUMENTS.map((document) => (
        <DocumentCard
          key={document.id}
          document={document}
          onDownloadPress={onDownloadPress}
          onMorePress={onMorePress}
        />
      ))}
    </View>
  );
};

export default DocumentsList;
