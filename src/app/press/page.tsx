import EditorialPage from '@/components/EditorialPage';

export default function PressPage() {
  return (
    <EditorialPage 
      title="Notícias & Contatos" 
      subtitle="Para jornalistas, pesquisadores e veículos de mídia interessados na intersecção entre IA, design e produtividade."
      category="EMPRESA // 02"
    >
      <div className="prose-custom">
        <h2>Nossa História na Mídia</h2>
        <p>
          A Synapso Labs começou como um laboratório de pesquisa dedicado a entender os gargalos cognitivos da colaboração. 
          Hoje, é uma plataforma global que atende a mais de 200.000 equipes. 
        </p>
        <h2>Recursos</h2>
        <ul>
          <li><strong>Kit de Marca (2026)</strong>: Logotipos de alta resolução, tipografia e paleta de cores.</li>
          <li><strong>Comunicados à Imprensa</strong>: O lançamento do nosso Orquestrador de Tarefas Neural.</li>
          <li><strong>Entrevistas & Artigos</strong>: Mergulhos profundos na nossa filosofia de design com líderes da indústria.</li>
        </ul>
        <p>
          Para consultas de imprensa e mídia, entre em contato com nossa equipe de comunicações em <strong>press@synapso.app</strong>.
        </p>
      </div>
    </EditorialPage>
  );
}
