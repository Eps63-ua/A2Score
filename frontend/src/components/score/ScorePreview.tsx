import { IonIcon } from '@ionic/react';
import {
  musicalNoteOutline,
  downloadOutline,
  imageOutline,
  codeSlashOutline,
  heartOutline,
  heart,
} from 'ionicons/icons';

import '../../styles/ScorePreview.css';

type ResultTab = 'visual' | 'kern';

type ScorePreviewProps = {
  isGenerating: boolean;
  generatedScore: string | null;
  scoreSvgPages: string[];
  activeTab: ResultTab;
  displayTitle: string | null;
  isSavingScore: boolean;
  isScoreSaved: boolean;
  showSaveButton?: boolean;
  onChangeTab: (tab: ResultTab) => void;
  onDownloadCurrent: () => void;
  onSaveScore: () => void;
};

const ScorePreview: React.FC<ScorePreviewProps> = ({
  isGenerating,
  generatedScore,
  scoreSvgPages,
  activeTab,
  displayTitle,
  isSavingScore,
  isScoreSaved,
  showSaveButton = true,
  onChangeTab,
  onDownloadCurrent,
  onSaveScore,
}) => {
  return (
    <section className="panel score-panel">
      <div className="panel-title-row">
        <h2>Partitura Generada</h2>

        {generatedScore && (
          <div className="score-actions">
            {showSaveButton && (
              <button
                className={`icon-action-button secondary ${isScoreSaved ? 'saved' : ''}`}
                onClick={onSaveScore}
                disabled={isSavingScore || isScoreSaved}
                title={isScoreSaved ? 'Partitura guardada' : 'Guardar partitura'}
              >
                <IonIcon icon={isScoreSaved ? heart : heartOutline} />
              </button>
            )}

            <button
              className="icon-action-button"
              onClick={onDownloadCurrent}
              title={activeTab === 'visual' ? 'Descargar PDF' : 'Descargar Kern'}
            >
              <IonIcon icon={downloadOutline} />
            </button>
          </div>
        )}
      </div>

      {!generatedScore && !isGenerating && (
        <div className="empty-score">
          <IonIcon icon={musicalNoteOutline} />
          <p>La partitura aparecerá aquí</p>
        </div>
      )}

      {isGenerating && (
        <div className="loading-score">
          <div className="loader"></div>
          <p>Analizando audio y generando transcripción...</p>
        </div>
      )}

      {generatedScore && !isGenerating && (
        <>
          <div className="result-tabs">
            <button
              className={`result-tab ${activeTab === 'visual' ? 'active' : ''}`}
              onClick={() => onChangeTab('visual')}
            >
              <IonIcon icon={imageOutline} />
              Visual
            </button>

            <button
              className={`result-tab ${activeTab === 'kern' ? 'active' : ''}`}
              onClick={() => onChangeTab('kern')}
            >
              <IonIcon icon={codeSlashOutline} />
              Kern
            </button>
          </div>

          {displayTitle && (
            <div className="result-score-title">
              {displayTitle}
            </div>
          )}

          {activeTab === 'visual' && (
            <div className="generated-result">
              {scoreSvgPages.length > 0 ? (
                <div className="score-pages-container">
                  {scoreSvgPages.map((svgPage, index) => (
                    <div
                      key={index}
                      className="score-svg-container"
                      dangerouslySetInnerHTML={{ __html: svgPage }}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-score">
                  <IonIcon icon={musicalNoteOutline} />
                  <p>No hay partitura visual disponible</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'kern' && (
            <div className="generated-result">
              <div className="kern-output">
                <p>Transcripción en formato Kern/Humdrum</p>
                <pre>{generatedScore}</pre>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ScorePreview;