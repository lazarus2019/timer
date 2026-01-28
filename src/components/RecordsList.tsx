import type { Record } from '../types';
import { formatTime, formatDate } from '../utils/formatting';
import '../styles/RecordsList.css';

interface RecordsListProps {
  records: Record[];
  onDeleteRecord: (recordId: string) => void;
  onClearAll: () => void;
}

export function RecordsList({
  records,
  onDeleteRecord,
  onClearAll,
}: RecordsListProps) {
  if (records.length === 0) {
    return (
      <div className="records-list">
        <div className="records-list__empty">No records yet</div>
      </div>
    );
  }

  return (
    <div className="records-list">
      <div className="records-list__header">
        <h3>Records</h3>
        {records.length > 0 && (
          <button
            className="button button--small button--danger"
            onClick={onClearAll}
          >
            Clear All
          </button>
        )}
      </div>
      <ul className="records-list__items">
        {records.map((record, index) => (
          <li key={record.id} className="record-item">
            <div className="record-item__info">
              <span className="record-item__number">
                {record.mode === 'lap'
                  ? `Lap ${index + 1}`
                  : `Record ${index + 1}`}
              </span>
              <span className="record-item__duration">
                {formatTime(record.duration)}
              </span>
            </div>
            <div className="record-item__meta">
              <span className="record-item__timestamp">
                {formatDate(record.createdAt)}
              </span>
            </div>
            <button
              className="button button--small button--danger"
              onClick={() => onDeleteRecord(record.id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
