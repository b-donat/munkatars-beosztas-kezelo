import Header from "../components/Header";
import PageContainer from "../components/PageContainer";

export default function CleanerManagerPage() {
  return (
    <div className="min-vh-100 d-flex flex-column">
      <Header pageTitle="Takarításvezető felület" />
      <PageContainer>
        <div>tartalom</div>
      </PageContainer>
    </div>
  );
}
