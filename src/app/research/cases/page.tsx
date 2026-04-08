import EditorialPage from '@/components/EditorialPage';

export default function CaseStudies() {
  return (
    <EditorialPage 
      title="Desbloqueando a Eficiência Profunda com a Synapso" 
      subtitle="Como equipes de classe mundial estão transformando seus fluxos de engenharia, design e operações com produtividade integrada por IA."
      category="PESQUISA // 03"
    >
      <div className="prose-custom">
        <h2>Do Caos à Clareza</h2>
        <p>
          Estudamos como organizações de alto crescimento escalam sem perder o conhecimento institucional. Nossos estudos de caso destacam o impacto da substituição de ferramentas fragmentadas por um <strong>espaço de trabalho neural unificado</strong>.
        </p>
        <h2>Transformações em Destaque</h2>
        <ul>
          <li><strong>Equipes de Engenharia</strong>: Reduzindo o tempo de planejamento de sprint em 60% com mapeamento automatizado de dependências de tarefas.</li>
          <li><strong>Estúdios de Design</strong>: Gestão unificada de ativos e loops de feedback que cortam os ciclos de revisão pela metade.</li>
          <li><strong>Operações</strong>: Detecção de gargalos em tempo real usando análise preditiva em equipes globais.</li>
        </ul>
        <p>
          Cada estudo de caso é um testemunho do que é possível quando a inteligência é tecida na própria estrutura de como o trabalho é gerenciado e executado.
        </p>
      </div>
    </EditorialPage>
  );
}
