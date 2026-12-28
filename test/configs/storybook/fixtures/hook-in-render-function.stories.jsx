import {useArgs} from 'storybook/preview-api';
import {Checkbox} from './checkbox';

export default {component: Checkbox};

export const Example = {
  render: (args) => {
    const [{isChecked}, updateArgs] = useArgs();

    return <Checkbox {...args} isChecked={isChecked} onChange={() => updateArgs({isChecked: !isChecked})} />;
  },
};
