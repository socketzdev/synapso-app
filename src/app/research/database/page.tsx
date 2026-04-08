import EditorialPage from '@/components/EditorialPage';

export default function OpenDatabase() {
  return (
    <EditorialPage 
      title="A Base de Dados de Produtividade Aberta" 
      subtitle="Contribuindo para o bem comum global ao compartilhar metadados anonimizados sobre como os humanos resolvem problemas complexos juntos."
      category="PESQUISA // 04"
    >
      <div className="prose-custom">
        <h2>Uma Visão Compartilhada</h2>
        <p>
          Acreditamos que a produtividade não deve ser um segredo corporativo. Nossa <strong>Iniciativa de Base de Dados Aberta</strong> visa fornecer aos pesquisadores conjuntos de dados de alta fidelidade sobre gestão de tarefas e dinâmica de equipe.
        </p>
        <h2>O Modelo de Dados</h2>
        <ul>
          <li><strong>Anonimização do Ciclo de Vida da Tarefa</strong>: Como as tarefas se movem da ideação à conclusão em equipes de alto desempenho.</li>
          <li><strong>Latência Colaborativa</strong>: Analisando as lacunas na comunicação que levam a atrasos em projetos.</li>
          <li><strong>Estruturas de Gráfico de Conhecimento</strong>: Mapeando as relações entre conceitos e entregas em projetos complexos.</li>
        </ul>
        <p>
          Ao compartilhar nossos insights, esperamos acelerar o desenvolvimento de melhores ferramentas para todos, não apenas para os usuários da Synapso. 
        </p>
      </div>
    </EditorialPage>
  );
}
