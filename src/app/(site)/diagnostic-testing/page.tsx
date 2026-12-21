import DiagnosticCollectionPage, {
  generateCollectionMetadata,
  type CollectionPageProps,
} from "../general-diagnostics/DiagnosticCollectionPage";

export function generateMetadata() {
  return generateCollectionMetadata("diagnostic-testing");
}

export default function DiagnosticTestingPage(props: CollectionPageProps) {
  return <DiagnosticCollectionPage {...props} collection="diagnostic-testing" />;
}
