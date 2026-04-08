export default function Comparison() {
  return (
    <section className="py-32 px-6">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl md:text-5xl font-headline font-bold text-center text-white mb-20">
          Por que o Synapso?
        </h2>
        <div className="w-full space-y-1">
          <div className="grid grid-cols-2 md:grid-cols-3 p-6 text-xs font-bold tracking-widest text-white/40 border-b border-white/5">
            <div className="md:col-span-1 uppercase">Recurso</div>
            <div className="text-center text-dm-blue uppercase">Synapso</div>
            <div className="hidden md:block text-center uppercase">Outros</div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 p-8 bg-white/5 rounded-3xl items-center">
            <div className="text-white font-semibold">Motor Cognitivo IA</div>
            <div className="flex justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <div className="hidden md:flex justify-center">
              <span className="material-symbols-outlined text-white/10">cancel</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 p-8 items-center border-b border-white/5">
            <div className="text-white font-semibold">Velocidade Sub-100ms</div>
            <div className="flex justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <div className="hidden md:flex justify-center">
              <span className="material-symbols-outlined text-white/10">cancel</span>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 p-8 bg-white/5 rounded-3xl items-center">
            <div className="text-white font-semibold">Docs &amp; Projetos Unidos</div>
            <div className="flex justify-center">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <div className="hidden md:flex justify-center">
              <span className="material-symbols-outlined text-white/10">cancel</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
