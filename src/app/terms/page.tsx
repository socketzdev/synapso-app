import EditorialPage from '@/components/EditorialPage';

export default function TermsOfService() {
  return (
    <EditorialPage 
      title="Termos de Serviço" 
      subtitle="Como você usa a Synapso e o que pode esperar de nós como sua parceira de espaço de trabalho."
      category="LEGAL // 02"
    >
      <div className="prose-custom">
        <h2>Sua Conta</h2>
        <p>
          Você é responsável por manter a segurança de sua conta e de quaisquer dados que criar. 
          O uso indevido da plataforma para fins ilegais ou maliciosos resultará no encerramento da conta.
        </p>
        <h2>Os Serviços</h2>
        <ul>
          <li><strong>Disponibilidade</strong>: Planejamos 99,9% de tempo de atividade para todas as contas Core e Pro.</li>
          <li><strong>Propriedade Intelectual</strong>: Você é o proprietário do seu conteúdo. A Synapso é proprietária do software e das interfaces.</li>
          <li><strong>Integrações de Terceiros</strong>: Não somos responsáveis pelas práticas de dados de aplicativos externos que você conectar.</li>
        </ul>
        <p>
          Ao usar a Synapso, você está se juntando a uma comunidade de profissionais comprometidos com o foco e a clareza. 
        </p>
      </div>
    </EditorialPage>
  );
}
