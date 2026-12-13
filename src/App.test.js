import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

jest.mock('use-sound', () => () => [mockPlay]);
const mockPlay = jest.fn();

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers();
});

afterEach(() => { jest.useRealTimers(); });

it('records focus seconds across tabs and excludes short breaks', () => {
  render(<App />);
  expect(screen.getByRole('timer')).toHaveTextContent('25:00');
  fireEvent.click(screen.getByRole('button', { name: '공부 기록' }));
  expect(screen.getByText('아직 공부 기록이 없어요.')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '타이머로 이동' }));
  fireEvent.change(screen.getByLabelText('공부 과목'), { target: { value: '영어' } });
  fireEvent.click(screen.getByRole('button', { name: '시작' }));
  fireEvent.click(screen.getByRole('button', { name: '공부 기록' }));
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByText('영어')).toBeInTheDocument();
  expect(screen.getAllByText('0분 1초')).toHaveLength(2);

  fireEvent.click(screen.getByRole('button', { name: '타이머' }));
  fireEvent.click(screen.getByRole('button', { name: /짧은 휴식/ }));
  expect(screen.getByRole('timer')).toHaveTextContent('5:00');
  fireEvent.click(screen.getByRole('button', { name: '시작' }));
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByRole('timer')).toHaveTextContent('4:59');
  expect(JSON.parse(window.localStorage.getItem('pomodoro.studyTimes'))).toEqual({ 영어: 1 });

  const navigation = screen.getByRole('navigation', { name: '페이지 선택' });
  expect([...navigation.querySelectorAll('button')].map((button) => button.textContent))
    .toEqual(['공부 기록', '타이머', '포켓몬 성장']);
  fireEvent.click(screen.getByRole('button', { name: '성장 화면 열기' }));
  expect(screen.getByRole('button', { name: '포켓몬 성장' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('button', { name: '도감' })).toBeDisabled();
  expect(screen.getByText('누적 집중 시간 (분:초)').nextElementSibling).toHaveTextContent('0:01');
  expect(screen.getByText('콩이 · 레벨 1')).toBeInTheDocument();
  expect(screen.getByText('1 XP')).toBeInTheDocument();
});

it('restores added subjects before any study is recorded', () => {
  const prompt = jest.spyOn(window, 'prompt').mockReturnValue('과학');
  try {
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: '+ 과목 추가' }));
    expect(screen.getByLabelText('공부 과목')).toHaveValue('과학');
    expect(window.localStorage.getItem('pomodoro.studyTimes')).toBeNull();
    unmount();
    render(<App />);
    expect(screen.getByRole('option', { name: '과학' })).toBeInTheDocument();
  } finally {
    prompt.mockRestore();
  }
});

it('levels up the sample pet when actual focus reaches 25 minutes', () => {
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 국어: 1499 }));
  const { unmount } = render(<App />);
  expect(screen.getByText('콩이 · 레벨 1')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '시작' }));
  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByText('콩이 · 레벨 2')).toBeInTheDocument();
  unmount();

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '성장 화면 열기' }));
  expect(screen.getByText('1500 XP')).toBeInTheDocument();
  expect(screen.getByRole('progressbar', { name: '다음 레벨 진행도' })).toHaveAttribute('value', '0');
});
