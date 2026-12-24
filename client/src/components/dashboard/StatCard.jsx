const StatCard = ({ title, value, description, icon: Icon, color }) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#172338] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">{title}</p>

        <div className={`rounded-lg p-2 ${color}`}>
          <Icon size={20} aria-hidden="true" />
        </div>
      </div>

      <h3 className="mt-4 text-3xl font-bold text-white">{value}</h3>

      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </div>
  );
};

export default StatCard;
