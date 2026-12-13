export default function SubjectSelector({ subjects, selectedSubject, onSelect, onAdd, onRemove, disabled }) {
  const addSubject = () => {
    const name = window.prompt('추가할 과목을 입력하세요');
    if (name) onAdd(name.trim());
  };

  return (
    <div className="subject-selector">
      <h2><label htmlFor="study-subject">공부 과목</label></h2>
      {disabled && <p>과목을 바꾸려면 타이머를 일시정지하세요.</p>}
      <div className="subject-actions">
        <div className="subject-select-wrap">
          <select id="study-subject" disabled={disabled} value={selectedSubject}
            onChange={(event) => onSelect(event.target.value)}>
            {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
          </select>
        </div>
        <div className="subject-edit-actions">
          <button type="button" disabled={disabled} onClick={addSubject}>+ 과목 추가</button>
          <button type="button" disabled={disabled || subjects.length <= 1} onClick={onRemove}>
            과목 삭제
          </button>
        </div>
      </div>
      {subjects.length === 1 && <p>공부 과목은 하나 이상 필요해요.</p>}
    </div>
  );
}
