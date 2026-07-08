export default function Ticket({ task, index, onToggle, onEdit, onDelete }) {
  const ticketNumber = String(index + 1).padStart(4, '0');

  return (
    <div className={`ticket ${task.completed ? 'done' : ''}`}>
      <div className="ticket-stub">
        <span className="ticket-num">#{ticketNumber}</span>
        <span className={`stamp ${task.priority}`}>{task.priority?.toUpperCase()}</span>
      </div>
      <div className="ticket-body">
        <div className="ticket-main">
          <input
            type="checkbox"
            className="ticket-check"
            checked={task.completed}
            onChange={() => onToggle(task)}
            aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
          />
          <div>
            <p className="ticket-title">{task.title}</p>
            {task.description && <p className="ticket-desc">{task.description}</p>}
          </div>
        </div>
        <div className="ticket-actions">
          <button className="icon-btn" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button className="icon-btn danger" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
