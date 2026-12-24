import {readUrlParameter, writeUrlParameter} from './url-parameters';

type MarkState = '' | 'true' | 'false';

const NEXT_STATES: Readonly<Record<MarkState, MarkState>> = {'': 'true', true: 'false', false: ''};

const isMarkState = (value: string): value is MarkState => Object.hasOwn(NEXT_STATES, value);

const describeState = (state: MarkState, noun: string) =>
  state.length === 0 ? 'not applied' : `only ${noun} ${state === 'true' ? 'with' : 'without'} it`;

export type MarkButtons = readonly [HTMLButtonElement, ...HTMLButtonElement[]];

export const findMarkButtons = (container: Element, filter: Element): readonly MarkButtons[] =>
  Array.from(filter.querySelectorAll(':scope button[data-parameter]'), (button) => [
    button,
    ...container.querySelectorAll(
      `:scope > .filter-bar button[data-parameter='${CSS.escape(button.dataset.parameter || '')}']`,
    ),
  ]);

export const createMarkFilter = ({
  buttons,
  noun,
  hasMark,
}: {
  buttons: MarkButtons;

  noun: string;

  hasMark: (index: number) => boolean;
}) => {
  const {parameter = ''} = buttons[0].dataset;
  let state: MarkState = '';

  const setState = (newState: MarkState) => {
    state = newState;
    const stateDescription = describeState(newState, noun);
    buttons.forEach((button) => {
      button.dataset.state = newState;
      const label = button.querySelector(':scope [data-label]')?.textContent;
      button.title = `${label}: ${stateDescription}`;
      const description = button.querySelector(':scope [data-description]');
      if (description) {
        description.textContent = `: ${stateDescription}`;
      }
    });
  };

  const urlState = readUrlParameter(parameter) || '';
  setState(isMarkState(urlState) ? urlState : '');

  return {
    onChange: (listener: () => void) => {
      buttons.forEach((button) => {
        button.addEventListener('click', () => {
          setState(NEXT_STATES[state]);
          writeUrlParameter(parameter, state);
          listener();
        });
      });
    },
    isApplied: () => state.length > 0,
    isMatch: (index: number) => {
      const isMarkWanted = state === 'true';
      return state.length === 0 || hasMark(index) === isMarkWanted;
    },
  };
};
