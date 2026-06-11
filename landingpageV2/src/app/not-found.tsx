import ImageFallback from "@/helpers/ImageFallback";
import SeoMeta from "@/partials/SeoMeta";
import Link from "next/link";

const NotFound = async () => {
  return (
    <>
      <SeoMeta title={"Page Not Found"} />
      <section className="section relative overflow-hidden">
        <div
          className="absolute top-0 inset-0 w-full h-full bg-cover bg-center animate-horizontal-expand origin-center -z-10"
          style={{ backgroundImage: "url(/images/icons/banner.svg)" }}
        >
        </div>

        {/* glow layers */}
        <div className="glow-layer left-[10%] top-40"></div>
        <div className="glow-layer left-[50%] top-10"></div>
        <div className="glow-layer -right-[30%] top-[30%]"></div>

        <div className="section">
          <div
            className="container text-center"
            data-aos="zoom-out-sm"
            data-aos-duration="1000"
          >
            <ImageFallback
              src="/images/icons/404.svg"
              className="mx-auto mb-10"
              height={335}
              width={400}
              alt=""
              aria-hidden="true"
            />

            <h1>Sorry! Page not found</h1>
            <p className="text-center mt-4 mb-10">
              it looks like the page you’re looking for doesn’t exist or might <br
              />
              have been moved. don’t worry, let’s get you back on track!
            </p>
            <Link href="/" className="btn btn-primary">Homepage</Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default NotFound;
