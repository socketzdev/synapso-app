import EditorialPage from '@/components/EditorialPage';

export default function CookieSettings() {
  return (
    <EditorialPage 
      title="Preferências de Cookies" 
      subtitle="Transparência total sobre os dados que armazenamos no seu navegador para fazer a Synapso funcionar melhor para você."
      category="LEGAL // 03"
    >
      <div className="prose-custom">
        <h2>Como Usamos Cookies</h2>
        <p>
          Usamos apenas cookies essenciais para gerenciar suas sessões, preferências e a segurança da plataforma. 
          Não permitimos cookies de rastreamento ou publicidade de terceiros em nosso ambiente de trabalho.
        </p>
        <h2>Cookies Funcionais</h2>
        <ul>
          <li><strong>Autenticação</strong>: Essencial para manter você conectado à sua conta com segurança.</li>
          <li><strong>Preferências</strong>: Salvando suas configurações de modo escuro ou claro entre dispositivos.</li>
          <li><strong>Análise</strong>: Análises hospedadas internamente para monitorar o desempenho da plataforma e as velocidades de carregamento. </li>
        </ul>
        <p>
          Você sempre pode gerenciar ou bloquear esses cookies através do seu navegador, mas alguns recursos (como permanecer conectado) não funcionarão.
        </p>
      </div>
    </EditorialPage>
  );
}
