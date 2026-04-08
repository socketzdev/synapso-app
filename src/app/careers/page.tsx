import EditorialPage from '@/components/EditorialPage';

export default function CareersPage() {
  return (
    <EditorialPage 
      title="A Arquitetura do Futuro do Trabalho" 
      subtitle="Estamos construindo a interface para o próximo século de inteligência coletiva. Junte-se à nossa missão de redefinir a produtividade humana."
      category="EMPRESA // 01"
    >
      <div className="prose-custom">
        <h2>Nossa Cultura</h2>
        <p>
          Na Synapso, não apenas "trabalhamos" — resolvemos problemas de alta dimensão. Nossa equipe é composta por filósofos, designers e engenheiros obcecados pela mecânica da eficiência e da criatividade.
        </p>
        <h2>Vagas Abertas</h2>
        <ul>
          <li><strong>Arquiteto Neural Líder</strong>: Escalando nossos modelos transformadores contextuais para previsão de tarefas em tempo real.</li>
          <li><strong>Product Designer (Foco Editorial)</strong>: Criando interfaces minimalistas e sem fricção para colaboração de alto nível.</li>
          <li><strong>Engenheiro de Sistemas Full-Stack</strong>: Construindo os bancos de dados distribuídos que alimentam nosso gráfico de conhecimento global.</li>
        </ul>
        <p>
          Oferecemos trabalho 100% remoto, transparência radical e a oportunidade de construir um produto geracional que sobreviverá à nossa implementação inicial.
        </p>
      </div>
    </EditorialPage>
  );
}
