import AccountLinks from "./AccountLinks";
import FooterBottom from "./FooterBottom";
import QuickLinks from "./QuickLinks";
import InformationLinks from "./InformationLinks";

const Footer = () => {
  return (
    <footer className="overflow-hidden border-t border-gray-3">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:py-12 xl:px-0">
        <div className="flex flex-col items-start gap-5 lg:flex-row lg:justify-between lg:gap-8 px-[5px]">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <QuickLinks />
            <InformationLinks />
          </div>
          <div className="shrink-0 lg:w-48">
            <AccountLinks />
          </div>
        </div>
      </div>
      <FooterBottom />
    </footer>
  );
};

export default Footer;
