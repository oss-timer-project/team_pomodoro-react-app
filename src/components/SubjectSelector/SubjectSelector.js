export default function SubjectSelector({subjects,selectedSubject,onSelect,onAdd}){
    //과목관리, 선택 과목, 
  const SubjectAdd = () => { //과목 추가
    const name = prompt("추가할 과목을 입력하세요");

    if (name && name.trim()) {
      onAdd(name.trim());
    }
  };

  return (
    <div className="subject-selector">
      <h2>오늘 공부할 과목 선택하기</h2>

      <select
        value={selectedSubject}
        onChange={(e) => onSelect(e.target.value)}
      >
        {subjects.map((subject) => (
          <option key={subject} value={subject}>
            {subject}
          </option>
        ))}
      </select>

      <button onClick={SubjectAdd}>
        + 과목 추가
      </button>

      <p>선택한 과목: {selectedSubject}</p>
    </div>
  );
}
