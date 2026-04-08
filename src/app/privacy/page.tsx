import EditorialPage from '@/components/EditorialPage';

export default function PrivacyPolicy() {
  return (
    <EditorialPage 
      title="Política de Privacidade" 
      subtitle="Seus dados são seu legado. Estamos comprometidos em protegê-los com os mais altos padrões de segurança e transparência."
      category="LEGAL // 01"
    >
      <div className="prose-custom">
        <h2>Nós Não Vendemos Seus Dados</h2>
        <p>
          Na Synapso, estamos construindo uma ferramenta para produtividade, não um balcão de dados. 
          Suas informações são usadas exclusivamente para melhorar sua experiência dentro da plataforma.
        </p>
        <h2>O Que Coletamos</h2>
        <ul>
          <li><strong>Informações da Conta</strong>: Nome, e-mail e detalhes de faturamento fornecidos durante o cadastro.</li>
          <li><strong>Metadados de Uso</strong>: Dados anonimizados sobre como os recursos são usados para nos ajudar a priorizar o desenvolvimento.</li>
          <li><strong>Dados do Workspace</strong>: Conteúdo criptografado que você cria, que permanece 100% seu.</li>
        </ul>
        <p>
          Para mais informações sobre nossos princípios de soberania de dados, consulte nossa Pesquisa sobre Ética e Segurança.
        </p>
      </div>
    </EditorialPage>
  );
}
