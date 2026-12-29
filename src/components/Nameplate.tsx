const Nameplate = () => {
  return (
    <div className="absolute top-5 sm:top-15 left-1/2 -translate-x-1/2 z-20 w-max sm:w-[500px] max-w-[calc(100vw-2rem)] h-auto sm:min-h-[85px] border-2 border-[var(--brown-medium)] rounded-lg sm:rounded-[25px] px-2 py-0 sm:p-2 text-center bg-[var(--parchment-light)] [filter:drop-shadow(0_4px_8px_var(--shadow-dark))]">
      {/* Inner border decoration */}
      <div className="hidden sm:block absolute top-2 left-2 right-2 bottom-2 border-[0.8px] border-[var(--brown-light)] rounded-[20px] opacity-40 pointer-events-none" />

      {/* Decorative corner elements */}
      <div className="hidden sm:block absolute top-2 left-2 w-[5px] h-[5px] rounded-full bg-[var(--brown-light)] opacity-50" />
      <div className="hidden sm:block absolute top-2 right-2 w-[5px] h-[5px] rounded-full bg-[var(--brown-light)] opacity-50" />
      <div className="hidden sm:block absolute bottom-2 left-2 w-[5px] h-[5px] rounded-full bg-[var(--brown-light)] opacity-50" />
      <div className="hidden sm:block absolute bottom-2 right-2 w-[5px] h-[5px] rounded-full bg-[var(--brown-light)] opacity-50" />

      {/* Text content */}
      <div className="relative p-[5px]">
        <h1 className="text-lg sm:text-2xl whitespace-nowrap font-semibold tracking-wider text-[var(--brown-dark)] leading-tight [text-shadow:0_1px_1px_var(--white-highlight-medium)] [font-variant:small-caps]">
          Gabriele's Travel Chronicles
        </h1>
        <p className="hidden sm:block text-base italic text-[var(--brown-medium)] [text-shadow:0_0.5px_0.5px_var(--white-highlight)]">
          Postcards from Around the World
        </p>
      </div>
    </div>
  );
};
export default Nameplate;
