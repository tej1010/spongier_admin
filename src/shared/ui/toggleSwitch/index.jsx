import './index.css'

/**
 * ToggleSwitch Component
 * Props:
 * - checked: boolean (current status)
 * - onChange: function (called with new status)
 * - activeLabel: string (label for active state)
 * - inactiveLabel: string (label for inactive state)
 * - disabled: boolean (disable interactions)
 * - deleted: boolean (show deleted label/style)
 * - deletedLabel: string (label for deleted state)
 */
const ToggleSwitch = ({ checked, onChange, activeLabel = 'Active', inactiveLabel = 'Inactive', disabled = false, deleted = false, deletedLabel = 'Deleted' }) => {
  return (
    <label className={`toggle-switch${checked ? ' checked' : ''}${disabled ? ' disabled' : ''}${deleted ? ' deleted' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={e => {
          if (disabled) return;
          onChange(e.target.checked);
        }}
      />
      <span className="slider" />
      <span className="status-label">{deleted ? deletedLabel : (checked ? activeLabel : inactiveLabel)}</span>
    </label>
  );
};

export default ToggleSwitch;
