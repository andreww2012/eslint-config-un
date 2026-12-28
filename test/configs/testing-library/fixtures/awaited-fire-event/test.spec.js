import {fireEvent, screen} from '@testing-library/svelte';

it('works', async () => {
  await fireEvent.click(screen.getByRole('button'));
});
