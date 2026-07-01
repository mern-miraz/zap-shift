const WorksCard = ({ work }) => {
  const { title, description, icon: Icon } = work;

  return (
    <div className="bg-white shadow-lg rounded-3xl p-8">
      <div className="mb-6">
        <Icon className="text-4xl text-heading" />
      </div>

      <h3 className="text-[20px] font-bold text-heading mb-3">{title}</h3>

      <p className="text-body leading-relaxed">{description}</p>
    </div>
  );
};

export default WorksCard;
