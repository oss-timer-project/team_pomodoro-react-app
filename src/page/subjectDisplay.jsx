function formatStudyTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;
  return hours ? `${hours}시간 ${minutes}분 ${seconds}초` : `${minutes}분 ${seconds}초`;
}

export default function SubjectDisplay({ studyTimes, onOpenTimer }) {
  const records = [...studyTimes].sort(([, first], [, second]) => second - first);
  const totalSeconds = records.reduce((total, [, seconds]) => total + seconds, 0);

  return (
    <section className="subject-display" aria-labelledby="records-title">
      <header className="page-heading"><h2 id="records-title">공부 기록</h2></header>
      <div className="panel records-card">
        <p>이 브라우저에 저장된 누적 집중 시간이에요.</p>
        {records.length > 0 ? (
          <>
            <dl className="record-summary">
              <div><dt>총 집중 시간</dt><dd>{formatStudyTime(totalSeconds)}</dd></div>
              <div><dt>기록된 과목</dt><dd>{records.length}개</dd></div>
            </dl>
            <h3 className="section-heading">과목별 공부 시간</h3>
            <dl className="record-list">
              {records.map(([subject, seconds]) => (
                <div key={subject}>
                  <dt>{subject}</dt>
                  <dd>{formatStudyTime(seconds)}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <div className="records-empty">
            <strong>아직 공부 기록이 없어요.</strong>
            <p>타이머에서 과목을 선택하고 집중을 시작하면 여기에 표시돼요.</p>
            <button type="button" onClick={onOpenTimer}>타이머로 이동</button>
          </div>
        )}
      </div>
    </section>
  );
}
