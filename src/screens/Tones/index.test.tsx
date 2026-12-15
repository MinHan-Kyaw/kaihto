import { MemoryRouter, Route, Routes } from 'react-router';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { playAudio } from '../../services/audio';
import { inBurmese } from '../../tests/fixtures';

import Tones from '.';

vi.mock('../../services/audio', () => ({ playAudio: vi.fn(), stopAudio: vi.fn() }));

const renderTones = () => render(<Tones />, { wrapper: MemoryRouter });
const renderToneMarks = () => render(<Tones tab="marks" />, { wrapper: MemoryRouter });
const renderFinals = () => render(<Tones tab="finals" />, { wrapper: MemoryRouter });
const renderExamples = () => render(<Tones tab="examples" />, { wrapper: MemoryRouter });

const getCell = (rowName: RegExp, column: number) =>
  within(screen.getByRole('row', { name: rowName })).getAllByRole('cell')[column] as HTMLElement;

describe('Tones', () => {
  it('lists the five tones with their Thai names', () => {
    renderTones();

    const items = within(screen.getByRole('list', { name: 'The five tones' })).getAllByRole('listitem');

    expect(items.map((item) => item.textContent)).toEqual([
      'Mid Tone เสียงสามัญ',
      'Low Tone เสียงเอก',
      'Falling Tone เสียงโท',
      'High Tone เสียงตรี',
      'Rising Tone เสียงจัตวา',
    ]);
  });

  it('plays each tone', async () => {
    renderTones();

    await userEvent.click(screen.getByRole('button', { name: 'Hear Rising Tone' }));

    expect(playAudio).toHaveBeenCalledWith('/audio/tones/rising.m4a');
  });

  it('shows the tone each group takes on a short and a long vowel', () => {
    renderTones();

    const table = screen.getByRole('table', { name: 'Short and long vowels' });

    expect(
      within(table)
        .getAllByRole('columnheader')
        .slice(1)
        .map((header) => header.textContent)
    ).toEqual(['Group 1 Middle ก', 'Group 2 High ข', 'Group 3 Low ค']);
    expect([0, 1, 2].map((column) => getCell(/^Short vowels/, column).textContent)).toEqual([
      'Low Tone',
      'Low Tone',
      'High Tone',
    ]);
    expect([0, 1, 2].map((column) => getCell(/^Long vowels/, column).textContent)).toEqual([
      'Mid Tone',
      'Rising Tone',
      'Mid Tone',
    ]);
    expect(screen.getByRole('rowheader', { name: /^Short vowels/ })).toHaveTextContent('Short vowels Dead syllable คำตาย');
    expect(screen.getByRole('rowheader', { name: /^Long vowels/ })).toHaveTextContent('Long vowels Live syllable คำเป็น');
  });

  it('shows the Tones, Tone marks, Final sounds and Final examples tabs with their counts, Tones selected', () => {
    renderTones();

    expect(screen.getByRole('button', { name: 'Tones 5 tones' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Tone marks 4 tone marks' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Final sounds 8 final sounds' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Final examples 19 vowels' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('opens the Tone marks tab at its own address, from the top of the page', async () => {
    const scrollTo = vi.fn();
    vi.stubGlobal('scrollTo', scrollTo);
    render(
      <MemoryRouter initialEntries={['/tones']}>
        <Routes>
          <Route path="tones" element={<Tones />} />
          <Route path="tones/marks" element={<Tones tab="marks" />} />
          <Route path="tones/finals" element={<Tones tab="finals" />} />
          <Route path="tones/examples" element={<Tones tab="examples" />} />
        </Routes>
      </MemoryRouter>
    );

    await userEvent.click(screen.getByRole('button', { name: /^Tone marks/ }));

    expect(screen.getByRole('button', { name: /^Tone marks/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'The four tone marks' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'The five tones' })).not.toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });

    await userEvent.click(screen.getByRole('button', { name: /^Final sounds/ }));

    expect(screen.getByRole('button', { name: /^Final sounds/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { level: 2, name: 'Final sounds' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /^Final examples/ }));

    expect(screen.getByRole('heading', { level: 2, name: 'Final sound examples' })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  describe('given the Tone marks tab', () => {
    it('shows กา with no mark and with each of the four marks, in the five tones, as the source does', () => {
      renderToneMarks();

      const items = within(screen.getByRole('list', { name: 'One syllable with each tone mark' })).getAllByRole('listitem');

      expect(items.map((item) => item.textContent)).toEqual([
        'No mark กา Mid Tone',
        '◌่ไม้เอก mai-ek ก่า Low Tone',
        '◌้ไม้โท mai-tho ก้า Falling Tone',
        '◌๊ไม้ตรี mai-dtrii ก๊า High Tone',
        '◌๋ไม้จัตวา mai-jat-dta-waa ก๋า Rising Tone',
      ]);
      expect(items.map((item) => item.dataset.tone)).toEqual(['mid', 'low', 'falling', 'high', 'rising']);
    });

    it('plays each syllable', async () => {
      renderToneMarks();

      await userEvent.click(screen.getByRole('button', { name: 'Hear ก๋า' }));
      expect(playAudio).toHaveBeenLastCalledWith('/audio/tone-marks/gaa-rising.m4a');

      await userEvent.click(screen.getByRole('button', { name: 'Hear กา' }));
      expect(playAudio).toHaveBeenLastCalledWith('/audio/tone-marks/gaa-mid.m4a');
    });

    it('marks the Thai text as Thai', () => {
      renderToneMarks();

      expect(screen.getByText('ไม้จัตวา')).toHaveAttribute('lang', 'th');
      expect(screen.getByText('ก๋า')).toHaveAttribute('lang', 'th');
    });
  });

  it('has no table of the tone each mark gives in each group', () => {
    renderToneMarks();

    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it("states the source's tone rules for each group instead of a title above the tone mark table", () => {
    renderToneMarks();

    expect(
      within(screen.getByRole('list', { name: 'Middle Class' }))
        .getAllByRole('listitem')
        .map((item) => item.textContent)
    ).toEqual([
      'Gp 1 + Short Vowel - Low Tone',
      'Gp 1 + Long Vowels - Mid Tone',
      'Gp 1 + Long/Short Vowels + Tone Mark - Tone Mark အသံ',
    ]);
    expect(within(screen.getByRole('list', { name: 'Low Class' })).getAllByRole('listitem')[2]).toHaveTextContent(
      'Gp 3 + Long/Short Vowel + Tone Mark - Tone Mark အသံတစ်ခုကျော်'
    );
    expect(screen.getByText('အသံတစ်ခုကျော်')).toHaveAttribute('lang', 'my');
    expect(screen.queryByText(/A tone mark sets the tone/)).not.toBeInTheDocument();
  });

  describe('given the Final sounds tab', () => {
    it('shows the five live and three dead finals with their sounds', () => {
      renderFinals();

      const texts = (name: RegExp) =>
        within(screen.getByRole('list', { name }))
          .getAllByRole('listitem')
          .map((item) => item.textContent);

      expect(texts(/^Live finals/)).toEqual(['ง ng', 'น n', 'ม m', 'ย y', 'ว w']);
      expect(texts(/^Dead finals/)).toEqual(['ก k', 'ด t', 'บ p']);
      expect(screen.getByRole('heading', { level: 3, name: 'Live finals สะกดเป็น Mostly used' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'Dead finals สะกดตาย Mostly used' })).toBeInTheDocument();
      expect(screen.getByText('ง')).toHaveAttribute('lang', 'th');
    });

    it('shows the five more live finals as mostly used, with the kin example, then the other letters', () => {
      renderFinals();

      expect(screen.getByRole('heading', { level: 3, name: 'Five more live finals Mostly used' })).toBeInTheDocument();
      expect(
        within(screen.getByRole('list', { name: 'แม่กน: sounds like น' }))
          .getAllByRole('listitem')
          .map((item) => item.textContent)
      ).toEqual(['ญ', 'ณ', 'ร', 'ล', 'ฬ']);
      expect(screen.getByText('กิ + ร')).toHaveAttribute('lang', 'th');
      expect(screen.getByText('The sound is the same.')).toBeInTheDocument();
      expect(
        within(screen.getByRole('list', { name: 'More dead finals' }))
          .getAllByRole('list')
          .map((list) => list.getAttribute('aria-label'))
      ).toEqual(['แม่กก: sounds like ก', 'แม่กบ: sounds like บ', 'แม่กด: sounds like ด']);
      expect(screen.getByRole('list', { name: 'แม่กด: sounds like ด' })).toHaveTextContent('จชซฎฏฐฑฒตถทธศษส');
      expect(screen.getByRole('list', { name: 'Never a final' })).toHaveTextContent('ฉฌผฝหอฮ');
    });

    it("states the source's tone rules for syllables with a final, without example words", () => {
      renderFinals();

      const rules = screen.getAllByRole('list', { name: 'Tones with a final' }).map((list) =>
        within(list)
          .getAllByRole('listitem')
          .map((item) => item.textContent)
      );

      expect(rules).toEqual([
        ['Gp 1/3 + short/long vowel + live final = Mid Tone', 'Gp 2 + short/long vowel + live final = Rising Tone'],
        ['Gp 1/2 + short/long vowel + dead final = Low Tone'],
        ['Gp 3 + short vowel + dead final = High Tone'],
        ['Gp 3 + long vowel + dead final = Falling Tone'],
      ]);
      expect(screen.getByText('With a tone mark, the tone follows the tone mark rule.')).toBeInTheDocument();

      expect(screen.queryByRole('list', { name: 'Words' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^Hear/ })).not.toBeInTheDocument();
    });
  });

  describe('given the Final examples tab', () => {
    // The text a screen reader gets: the arrow and its label are hidden, the mark's name follows the row.
    const rows = (vowelName: string) =>
      within(screen.getByRole('list', { name: vowelName }))
        .getAllByRole('listitem')
        .map((item) => {
          const copy = item.cloneNode(true) as HTMLElement;
          copy.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());

          return copy.textContent;
        });

    it("shows each vowel on ก with its finals, as the owner's table does", () => {
      renderExamples();

      expect(screen.getByRole('heading', { level: 3, name: '-ะ a Changes form' })).toBeInTheDocument();
      expect(rows('-ะ a Changes form')).toEqual([
        'กะ + น = กัน kan ไม้หันอากาศ mai-han-aa-gaat',
        'กะ + ม = กัม kam',
        'กะ + ง = กัง kang',
        'กะ + ย = ไก kay',
        "กะ + ว = กัว* kaw Doesn't exist",
      ]);
      expect(rows('โ-ะ o Drops out')).toEqual(['โกะ + น = กน kon', 'โกะ + ม = กม kom', 'โกะ + ง = กง kong']);
      expect(rows('เ-อ ooe Changes form')).toContain('เกอ + ย = เกย koey Drops out');
      expect(within(screen.getByRole('list', { name: '-ะ a Changes form' })).getAllByRole('listitem')[4]).toHaveAttribute(
        'data-unused'
      );
    });

    it("gives the owner's note in English, marking its Thai", () => {
      renderExamples();

      expect(screen.getByText(/takes the final/)).toHaveTextContent('When อะ or อา takes the final ย, it sounds like ไ.');
      expect(screen.getByText('ไ')).toHaveAttribute('lang', 'th');
    });

    it('points an arrow at ั in กัน and ็ in เก็น and แก็น, naming each mark', () => {
      renderExamples();

      const pointers = screen.getAllByText(/^mai-/, { selector: '[aria-hidden="true"] span' });

      expect(pointers.map((pointer) => [pointer.closest('.relative')?.firstChild?.textContent, pointer.textContent])).toEqual([
        ['กั', 'mai-han-aa-gaat'],
        ['ก็', 'mai-dtai-khuu'],
        ['ก็', 'mai-dtai-khuu'],
      ]);
      // Each name is followed by its mark, large, in brackets.
      expect(pointers.map((pointer) => pointer.parentElement?.textContent?.replace(/\s/g, ''))).toEqual([
        'mai-han-aa-gaat(ั)',
        'mai-dtai-khuu(็)',
        'mai-dtai-khuu(็)',
      ]);
      expect(rows('เ-ะ e Changes form')[0]).toBe('เกะ + น = เก็น ken ไม้ไต่คู้ mai-dtai-khuu');
    });

    it('tags the vowels that change form and those that drop out, and เกย, where เ-อ drops its อ', () => {
      renderExamples();

      expect(screen.getAllByText('Changes form').map((tag) => tag.closest('h3')?.textContent)).toEqual([
        '-ะ a Changes form',
        'เ-ะ e Changes form',
        'แ-ะ ae Changes form',
        'เ-อ ooe Changes form',
      ]);
      expect(screen.getAllByText('Drops out').map((tag) => tag.closest('h3, li')?.textContent)).toEqual([
        'โ-ะ o Drops out',
        '◌ัว uua Drops out',
        'เกอ + ย = เกย koey Drops out',
      ]);
      expect(screen.getAllByText('Drops out')[0]).toHaveAttribute('data-form', 'loss');
    });
  });

  describe('given the page is in Burmese', () => {
    it('names the tones and explains the rules in Burmese, keeping the Thai terms', () => {
      render(inBurmese(<Tones />), { wrapper: MemoryRouter });

      expect(screen.getByRole('heading', { level: 1, name: 'ထိုင်းအသံများ' })).toBeInTheDocument();
      expect(within(screen.getByRole('list', { name: 'အသံ ငါးမျိုး' })).getAllByRole('listitem')[0]).toHaveTextContent(
        'အလယ်အသံ เสียงสามัญ'
      );
      expect(screen.getByRole('rowheader', { name: /^သရတိုများ/ })).toHaveTextContent('သရတိုများ အသေဝဏ္ဏ คำตาย');
      expect(screen.getByRole('table', { name: 'သရတိုနှင့် သရရှည်' })).toHaveTextContent('အုပ်စု 1');
    });

    it('gives the tone mark names a Burmese pronunciation', () => {
      render(inBurmese(<Tones tab="marks" />), { wrapper: MemoryRouter });

      const items = within(screen.getByRole('list', { name: 'အသံအမှတ်တစ်ခုစီပါသော ဝဏ္ဏတစ်ခု' })).getAllByRole('listitem');

      expect(items[0]).toHaveTextContent('အမှတ် မပါ');
      expect(items[1]).toHaveTextContent('ไม้เอก မိုင်းအေ့ ก่า အနိမ့်အသံ');
      expect(screen.getByText('မိုင်းကျတ်သဝါး')).toHaveAttribute('lang', 'my');
      expect(screen.getByText('မိုင်းကျတ်သဝါး')).not.toHaveTextContent('mai');
    });

    it('names the finals as the source does, in their cards and their same-sound groups', () => {
      render(inBurmese(<Tones tab="finals" />), { wrapper: MemoryRouter });

      expect(within(screen.getByRole('list', { name: 'အသတ်ရှင် สะกดเป็น အသုံးများ' })).getAllByRole('listitem')[0]).toHaveTextContent(
        'ง ငေါအသတ် ng'
      );
      screen.getAllByText('နောအသတ်').forEach((name) => expect(name).toHaveAttribute('lang', 'my'));
      expect(screen.getByRole('heading', { level: 3, name: 'အသတ်ရှင် สะกดเป็น အသုံးများ' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'အသတ်သေ สะกดตาย အသုံးများ' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'ထပ်တိုးအသတ်ရှင် ၅ ခု အသုံးများ' })).toBeInTheDocument();
      expect(screen.getByText('Gp 1/3 + သရတို/ရှည် + အသတ်ရှင် = အလယ်အသံ')).toBeInTheDocument();
      // The dead-final rules end with the owner's hint at how Burmese writes the tone.
      expect(
        screen
          .getAllByRole('list', { name: 'အသတ်ရှင်/သေစည်းမျဉ်းနှင့် ဗျည်း+သရ+အသတ်+Tone Mark ပေါင်းစပ်ပုံ' })
          .slice(1)
          .map((list) => within(list).getByRole('listitem').textContent)
      ).toEqual([
        'Gp 1/2 + သရတို/ရှည် + အသတ်သေ = အနိမ့်အသံ ( း မပါအသံ )',
        'Gp 3 + သရတို + အသတ်သေ = အမြင့်အသံ ( း အသံ )',
        'Gp 3 + သရရှည် + အသတ်သေ = အကျအသံ ( ့ အသံ )',
      ]);
      expect(screen.getByText('( း အသံ )')).toHaveAttribute('lang', 'my');
      // Each group of letters with the same sound names its final too.
      ['နောအသတ်', 'ကောအသတ်', 'ဘောအသတ်', 'ဒေါအသတ်'].forEach((name) => expect(screen.getAllByText(name)).toHaveLength(2));
    });

    it("names the example vowels as the Vowels page does and keeps the owner's note in Burmese", () => {
      render(inBurmese(<Tones tab="examples" />), { wrapper: MemoryRouter });

      expect(screen.getByRole('button', { name: 'အသတ်သံ နမူနာ 19 သရ' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByRole('heading', { level: 3, name: '-ะ အ (a) ပုံပြောင်း' })).toBeInTheDocument();
      expect(screen.getByText('အူးရား')).toHaveAttribute('lang', 'my');
      expect(screen.getByText('မရှိ')).toBeInTheDocument();
      expect(screen.getByText(/အသတ်သတ်ရင်/)).toHaveAttribute('lang', 'my');
      expect(screen.getByText(/အသတ်သတ်ရင်/)).toHaveTextContent('อะ နဲ့ อา က ย အသတ်သတ်ရင် ไ အသံဖြစ်');
    });

    it('names the marks the arrows point at as the owner does, and tags the form changes ပုံပြောင်း', () => {
      render(inBurmese(<Tones tab="examples" />), { wrapper: MemoryRouter });

      expect(screen.getByText('မိုက်ဟန်အားကတ်', { selector: '[aria-hidden="true"] span' })).toHaveAttribute('lang', 'my');
      expect(screen.getAllByText('မိုက်တိုင်ခူး', { selector: '[aria-hidden="true"] span' })).toHaveLength(2);
      expect(screen.getByRole('heading', { level: 3, name: 'เ-ะ အေ့ (e) ပုံပြောင်း' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'แ-ะ အဲ့ (ae) ပုံပြောင်း' })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 3, name: 'โ-ะ အို့ (o) ပုံပျက်' })).toBeInTheDocument();
      expect(screen.getAllByText('ပုံပျက်')).toHaveLength(3);
    });
  });
});
