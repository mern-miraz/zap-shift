import WorksCard from "./WorksCard";
import { worksData } from "./worksData";

const Works = () => {
  return (
    <div className="my-20">
      <h2 className="text-heading text-subheading font-extrabold">
        How it Works
      </h2>

      <section className="py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {worksData.map((work) => (
            <WorksCard key={work.id} work={work} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Works;
