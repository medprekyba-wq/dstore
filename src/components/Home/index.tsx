import { Suspense } from "react";
import Categories from "./Categories";
import Hero from "./Hero";
import GeneralDiagnostics from "./GeneralDiagnostics";
import SpecializedDiagnostics from "./SpecializedDiagnostics";
import DiagnosticTesting from "./DiagnosticTesting";
import PromoBanner from "./PromoBanner";

const Home = () => {
  return (
    <main className="min-h-screen">
      <Suspense>
        <Hero />
      </Suspense>
      <Suspense>
        <Categories />
      </Suspense>
      <Suspense>
        <GeneralDiagnostics />
      </Suspense>
      <Suspense>
        <SpecializedDiagnostics />
      </Suspense>
      <Suspense>
        <PromoBanner />
      </Suspense>
      <Suspense>
        <DiagnosticTesting />
      </Suspense>
    </main>
  );
};

export default Home;
