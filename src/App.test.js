import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { getPokemonById } from './api/pokemonApi';

jest.mock('./api/pokemonApi');

jest.mock('use-sound', () => () => [mockPlay]);
const mockPlay = jest.fn();

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('pomodoro.started', '1');
  jest.useFakeTimers();
  getPokemonById.mockReset();
  getPokemonById.mockImplementation(() => new Promise(() => {}));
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
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  expect(screen.getByRole('button', { name: '포켓몬 성장' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByText('이 펫의 집중 시간').nextElementSibling).toHaveTextContent('0:01');
  expect(screen.getByText('1단계')).toBeInTheDocument();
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

it.each([
  [1799, 1, '0 / 3', '30분', '0:01'],
  [1800, 1, '1 / 3', '60분', '30:00'],
  [3599, 1, '1 / 3', '60분', '0:01'],
  [3600, 2, '2 / 3', '100분', '40:00'],
  [5999, 2, '2 / 3', '100분', '0:01'],
  [6000, 3, '3 / 3', null, null],
])('derives growth from %i seconds summed across subjects', (seconds, stage, goals, goal, remaining) => {
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 국어: 900, 영어: seconds - 900 }));
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  expect(screen.getByText(`${stage}단계`)).toBeInTheDocument();
  expect(screen.getByText(goals)).toBeInTheDocument();
  if (goal) {
    expect(screen.getByRole('progressbar', { name: `다음 목표 (${goal}) 진행도` })).toBeInTheDocument();
    expect(screen.getByText('다음 목표까지').nextElementSibling).toHaveTextContent(remaining);
  } else {
    expect(screen.getByText('모든 목표 달성')).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  }
});
it('opens /demo on the landing every time and adjusts growth without saving study or pets', () => {
  window.history.replaceState(null, '', '/demo');
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 영어: 12 }));
  try {
    const { unmount } = render(<App />);
    expect(screen.getByRole('heading', { name: '공부한 만큼, 파트너가 자라요.' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '시연 시작하기' }));

    const controls = within(screen.getByRole('region', { name: '발표용 공부 시간' }));
    const add = controls.getByRole('button', { name: '+30분' });
    const subtract = controls.getByRole('button', { name: '−30분' });
    const stages = within(screen.getByRole('region', { name: '성장 단계' })).getAllByRole('listitem');
    expect(subtract).toBeDisabled();
    expect(stages[0]).toHaveAttribute('aria-current', 'step');
    fireEvent.click(add);
    expect(within(stages[0]).getByText('목표 달성')).toBeInTheDocument();
    fireEvent.click(add);
    expect(stages[1]).toHaveAttribute('aria-current', 'step');
    fireEvent.click(add);
    fireEvent.click(add);
    expect(stages[2]).toHaveAttribute('aria-current', 'step');
    fireEvent.click(subtract);
    expect(stages[1]).toHaveAttribute('aria-current', 'step');

    fireEvent.click(add);
    fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
    fireEvent.click(within(screen.getByRole('region', { name: '파트너 둘러보기' }))
      .getByRole('button', { name: /꼬부기/ }));
    fireEvent.click(subtract);
    expect(controls.getByText('누적 집중 100분 0초')).toBeInTheDocument();
    expect(subtract).toBeDisabled();
    expect(JSON.parse(window.localStorage.getItem('pomodoro.studyTimes'))).toEqual({ 영어: 12 });
    expect(window.localStorage.getItem('pomodoro.petRoster.v1')).toBeNull();

    unmount();
    render(<App />);
    expect(screen.getByRole('button', { name: '시연 시작하기' })).toBeInTheDocument();
  } finally {
    window.history.replaceState(null, '', '/');
  }
});
it('removes a subject from the selector while keeping its records and allows restoring it', () => {
  window.localStorage.setItem('pomodoro.subjects', JSON.stringify(['국어', '영어', '수학', '과학']));
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 국어: 1800 }));
  const prompt = jest.spyOn(window, 'prompt').mockReturnValue('국어');
  try {
    const { unmount } = render(<App />);
    expect(screen.getByRole('option', { name: '과학' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '과목 삭제' }));
    expect(screen.getByLabelText('공부 과목')).toHaveValue('영어');
    unmount();

    render(<App />);
    expect(screen.queryByRole('option', { name: '국어' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
    expect(screen.getByText('1800 XP')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '타이머' }));
    fireEvent.click(screen.getByRole('button', { name: '+ 과목 추가' }));
    expect(screen.getByLabelText('공부 과목')).toHaveValue('국어');
    expect(screen.getByText('30:00')).toBeInTheDocument();
  } finally {
    prompt.mockRestore();
  }
});

it('prevents removing the last available subject', () => {
  render(<App />);
  const remove = screen.getByRole('button', { name: '과목 삭제' });
  fireEvent.click(remove);
  fireEvent.click(remove);
  expect(screen.getAllByRole('option')).toHaveLength(1);
  expect(remove).toBeDisabled();
});

it('unlocks a new pet, carries excess time forward only once, and restores the roster', async () => {
  jest.useRealTimers();
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 국어: 3000, 영어: 3200 }));
  getPokemonById
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementation(async (id) => ({ id, name: 'pokemon', image: '/pokemon.png', types: ['grass'] }));

  const { unmount } = render(<App />);
  expect(screen.queryByRole('heading', { name: '내 펫' })).not.toBeInTheDocument();
  expect(getPokemonById).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  expect(await screen.findByRole('button', { name: '다시 불러오기' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시 불러오기' }));
  expect(await screen.findByRole('img', { name: '이상해꽃' })).toHaveAttribute('src', '/pokemon.png');
  expect(screen.queryByRole('status', { name: '해금 티켓' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
  const dialog = screen.getByRole('dialog', { name: '파트너 둘러보기' });
  const candidates = within(dialog).getByRole('region', { name: '파트너 둘러보기' });
  expect(within(candidates).getByRole('status', { name: '해금 티켓' })).toHaveTextContent('1');
  const candidateImages = candidates.querySelectorAll('img');
  expect(candidateImages).toHaveLength(1);
  expect(candidateImages[0]).toHaveAttribute('src', expect.stringContaining('/1.png'));
  expect(within(candidates).getByRole('button', { name: /꼬부기/ }).querySelector('img')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /꼬부기.*어니부기/ }));
  expect(await screen.findByRole('img', { name: '꼬부기' })).toBeInTheDocument();
  expect(screen.getByText('200 XP')).toBeInTheDocument();
  expect(screen.queryByRole('status', { name: '해금 티켓' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
  expect(screen.getByRole('status', { name: '해금 티켓' })).toHaveTextContent('0');
  expect(within(screen.getByRole('region', { name: '파트너 둘러보기' })).getByRole('button', { name: /꼬부기/ }))
    .toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: '둘러보기 닫기' }));
  fireEvent.click(screen.getByRole('button', { name: '이전 펫' }));
  expect(await screen.findByRole('img', { name: '이상해꽃' })).toBeInTheDocument();
  expect(screen.getByText('6000 XP')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '이전 펫' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: '다음 펫' }));
  expect(await screen.findByRole('img', { name: '꼬부기' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '다음 펫' })).toBeDisabled();
  unmount();

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  expect(await screen.findByRole('img', { name: '꼬부기' })).toBeInTheDocument();
  expect(JSON.parse(window.localStorage.getItem('pomodoro.petRoster.v1'))).toEqual(['bulbasaur', 'squirtle']);
});

it('lets users browse before studying and only shows artwork for adopted partners', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  expect(screen.queryByRole('status', { name: '해금 티켓' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
  const dialog = screen.getByRole('dialog', { name: '파트너 둘러보기' });
  const candidates = within(dialog).getByRole('region', { name: '파트너 둘러보기' });
  expect(within(candidates).getByRole('status', { name: '해금 티켓' })).toHaveTextContent('0');
  const choices = within(candidates).getAllByRole('button');
  expect(choices).toHaveLength(5);
  choices.forEach((choice) => expect(choice).toBeDisabled());
  const candidateImages = candidates.querySelectorAll('img');
  expect(candidateImages).toHaveLength(1);
  expect(candidateImages[0]).toHaveAttribute('src', expect.stringContaining('/1.png'));
});

it('shows the welcome screen once and opens the timer without starting it', () => {
  window.localStorage.removeItem('pomodoro.started');
  const { unmount } = render(<App />);
  expect(screen.getByRole('heading', { name: '공부한 만큼, 파트너가 자라요.' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: '이상해씨' })).toBeInTheDocument();
  expect(screen.queryByRole('timer')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '공부 시작하기' }));
  expect(screen.getByRole('timer')).toHaveTextContent('25:00');
  expect(screen.getByRole('button', { name: '시작', exact: true })).toBeInTheDocument();
  unmount();

  render(<App />);
  expect(screen.queryByRole('button', { name: '공부 시작하기' })).not.toBeInTheDocument();
  expect(screen.getByRole('timer')).toHaveTextContent('25:00');
});

it('skips the welcome screen for existing study records', () => {
  window.localStorage.removeItem('pomodoro.started');
  window.localStorage.setItem('pomodoro.studyTimes', JSON.stringify({ 국어: 10 }));
  render(<App />);
  expect(screen.getByRole('timer')).toBeInTheDocument();
});

it('closes partner browsing with Escape or the close button', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: '포켓몬 성장' }));
  fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
  fireEvent.keyDown(screen.getByRole('dialog', { name: '파트너 둘러보기' }), { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '파트너 둘러보기' }));
  fireEvent.click(screen.getByRole('button', { name: '둘러보기 닫기' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
