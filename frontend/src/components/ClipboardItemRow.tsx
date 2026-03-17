import { ClipboardEntry } from '../types';

interface ClipboardItemRowProps {
  item: ClipboardEntry;
  index: number;
  selected: boolean;
  onSelect: (id: number) => void;
  onPin: (id: number) => void;
  onDelete: (id: number) => void;
}

function timeAgo(dateStr: string): string {
  const date = new Date(dateStr.replace(' ', 'T'));
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString();
}

export default function ClipboardItemRow({
  item,
  index,
  selected,
  onSelect,
  onPin,
  onDelete,
}: ClipboardItemRowProps) {
  return (
    <div
      className={`clipboard-item ${selected ? 'selected' : ''} ${item.pinned ? 'pinned' : ''}`}
      onClick={() => onSelect(item.id)}
      role="option"
      aria-selected={selected}
    >
      <div className="item-content">
        {index < 9 && <span className="item-number">{index + 1}</span>}
        <span className="item-preview">{item.preview}</span>
      </div>
      <div className="item-meta">
        <span className="item-time">{timeAgo(item.created_at)}</span>
        <div className="item-actions">
          <button
            className="action-btn pin-btn"
            onClick={(e) => { e.stopPropagation(); onPin(item.id); }}
            title={item.pinned ? 'Unpin' : 'Pin'}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
              {item.pinned ? (
                <path d="M4.146.146A.5.5 0 0 1 4.5 0h7a.5.5 0 0 1 .5.5c0 .68-.342 1.174-.646 1.479-.126.125-.25.224-.354.298v4.431l.078.048c.203.127.476.314.751.555C12.36 7.775 13 8.527 13 9.5a.5.5 0 0 1-.5.5h-4v4.5a.5.5 0 0 1-1 0V10h-4A.5.5 0 0 1 3 9.5c0-.973.64-1.725 1.17-2.189A5.921 5.921 0 0 1 5 6.708V2.277a2.77 2.77 0 0 1-.354-.298C4.342 1.674 4 1.179 4 .5a.5.5 0 0 1 .146-.354z" />
              ) : (
                <path d="M4.146.146A.5.5 0 0 1 4.5 0h7a.5.5 0 0 1 .5.5c0 .68-.342 1.174-.646 1.479-.126.125-.25.224-.354.298v4.431l.078.048c.203.127.476.314.751.555C12.36 7.775 13 8.527 13 9.5a.5.5 0 0 1-.5.5h-4v4.5a.5.5 0 0 1-1 0V10h-4A.5.5 0 0 1 3 9.5c0-.973.64-1.725 1.17-2.189A5.921 5.921 0 0 1 5 6.708V2.277a2.77 2.77 0 0 1-.354-.298C4.342 1.674 4 1.179 4 .5a.5.5 0 0 1 .146-.354zm1.58 1.408l-.002-.001.002.001zm-.002-.001A1.13 1.13 0 0 1 5.383 1h5.234a1.13 1.13 0 0 1-.341.553l-.06.06a.5.5 0 0 0-.143.31L10 2.073v4.854l-.264.165a5.1 5.1 0 0 0-.65.487 5.006 5.006 0 0 0-.767.81H7.681a5.006 5.006 0 0 0-.768-.81 5.1 5.1 0 0 0-.65-.487L6 6.927V2.073l-.073-.15a.5.5 0 0 0-.144-.31l-.059-.06z" />
              )}
            </svg>
          </button>
          <button
            className="action-btn delete-btn"
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            title="Delete"
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z" />
              <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H5.5l1-1h3l1 1H13a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
