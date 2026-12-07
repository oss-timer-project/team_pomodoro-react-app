
export default function subjectDisplay(subjects, studyTimes) {


    return(

        <section
        className="subject-display">
      <h2>과목별 공부 시간</h2>

      <ul>
        {subjects.map((subject) => {
          const totalSeconds = studyTimes.get(subject) ?? 0;
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;

          return (
            <li key={subject}>
              <strong>{subject}</strong> · {minutes}분 {seconds}초
            </li>
          );
        })}
      </ul>
    </section>
  );
}
     
