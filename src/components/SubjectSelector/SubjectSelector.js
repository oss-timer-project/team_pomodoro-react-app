export default function SubjectSelector({subjects,selectedSubject,onSelect,onAdd}){
    //과목관리, 선택 과목, (app.js에 subjects,selectedSubject, 추가하기)
  const SubjectAdd = () => { //과목 추가
    const name = prompt("추가할 과목을 입력하세요");
if (name)
     onAdd(name.trim());
  };

  return (
    <div className="subject-selector">
      <h2>오늘 공부할 과목을 선택하세요!</h2>

      <select value={selectedSubject}//선택
      onChange={(e)=>onSelect(e.target.value)}>

     {subjects.map((subject) => (//선택 옵션 value는 subjects에서 가져오기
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
