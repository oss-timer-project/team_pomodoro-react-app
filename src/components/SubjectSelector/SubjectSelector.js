export default function SubjectSelector({ subjects, selectedSubject, onSelect, onAdd, disabled }) {
  const addSubject = () => {
    const name = window.prompt('추가할 과목을 입력하세요');
    if (name) onAdd(name.trim());
  };

  return (
    <div className="subject-selector">
      <h2><label htmlFor="study-subject">공부 과목</label></h2>
      <p>{disabled ? '과목을 바꾸려면 타이머를 일시정지하세요.' : '집중 시간은 선택한 과목에 기록돼요.'}</p>
      <div className="subject-actions">
        <select id="study-subject" disabled={disabled} value={selectedSubject}
          onChange={(event) => onSelect(event.target.value)}>
          {subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
        </select>
        <button type="button" disabled={disabled} onClick={addSubject}>+ 과목 추가</button>
      </div>
    </div>
  );
}