import DiagnosticCollectionPage, {
  generateCollectionMetadata,
  type CollectionPageProps,
} from "../general-diagnostics/DiagnosticCollectionPage";

export function generateMetadata() {
  return generateCollectionMetadata("specialized-diagnostics");
}

export default function SpecializedDiagnosticsPage(props: CollectionPageProps) {
  return <DiagnosticCollectionPage {...props} collection="specialized-diagnostics" />;
}
