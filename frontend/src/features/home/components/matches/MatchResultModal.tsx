import type { Match } from '../../../../infraestructure/matches/matches-definitions'

interface MatchResultModalResult {
  status: 'success' | 'error'
  match?: Match
  message?: string
}

interface MatchResultModalProps {
  isOpen: boolean
  onClose: () => void
  result: MatchResultModalResult
}

export function MatchResultModal({
  isOpen,
  onClose,
  result,
}: MatchResultModalProps) {
  if (!isOpen) return null

  return (
    <div className="match-result-modal-backdrop" role="presentation" onClick={onClose}>
      <div className="match-result-modal" role="dialog" aria-modal="true" aria-label="Resultado de la creación del partido" onClick={(event) => event.stopPropagation()}>
        {result.status === 'success' && result.match ? (
          <>
            <h2 className="match-result-modal-title">Partido creado</h2>
            <p className="match-result-modal-message">
              Tu partido se ha creado correctamente.
            </p>
            <dl className="match-result-modal-data">
              <div className="match-result-modal-data-item">
                <dt>Fecha y hora</dt>
                <dd>{new Date(result.match.dateTime).toLocaleString('es-ES', {
                  weekday: 'short',
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}</dd>
              </div>
              <div className="match-result-modal-data-item">
                <dt>Pista</dt>
                <dd>{result.match.place ?? 'Pendiente de asignar'}</dd>
              </div>
              <div className="match-result-modal-data-item">
                <dt>Jugadores</dt>
                <dd>{`${result.match.players.length}/4`}</dd>
              </div>
            </dl>
          </>
        ) : (
          <>
            <h2 className="match-result-modal-title">No se pudo crear el partido</h2>
            <p className="match-result-modal-message">
              {result.message ?? 'No se pudo crear el partido.'}
            </p>
          </>
        )}
        <button className="match-result-modal-close" type="button" onClick={onClose}>
          Aceptar
        </button>
      </div>
    </div>
  )
}
