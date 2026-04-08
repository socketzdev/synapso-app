import EditorialPage from '@/components/EditorialPage';

export default function SafetyResearch() {
  return (
    <EditorialPage 
      title="Ética & Segurança em Inteligência Coletiva" 
      subtitle="Garantindo que, à medida que a IA se torne nossa principal parceira de trabalho, ela permaneça alinhada com os valores humanos, a soberania de dados e os princípios éticos."
      category="PESQUISA // 02"
    >
      <div className="prose-custom">
        <h2>A Estrutura para a Confiança</h2>
        <p>
          Na Synapso, priorizamos a segurança acima da velocidade. Nossa pesquisa explora a intersecção entre a <strong>Privacidade Diferencial</strong> e o <strong>Alinhamento de Modelos</strong>. 
          Acreditamos que um espaço de trabalho é tão produtivo quanto for seguro. 
        </p>
        <h2>Pilares Éticos</h2>
        <ul>
          <li><strong>Soberania de Dados</strong>: Os usuários possuem 100% de seus dados e seus derivados.</li>
          <li><strong>Transparência Algorítmica</strong>: Fornecemos interfaces de IA explicáveis para cada decisão automatizada.</li>
          <li><strong>Guardrails de Humano-no-Loop</strong>: A IA serve como assistente, nunca como autoridade final sobre o trabalho.</li>
        </ul>
        <p>
          Construir uma inteligência coletiva confiável exige mais do que apenas código; exige um compromisso profundo com as implicações éticas de cada recurso que lançamos.
        </p>
      </div>
    </EditorialPage>
  );
}
