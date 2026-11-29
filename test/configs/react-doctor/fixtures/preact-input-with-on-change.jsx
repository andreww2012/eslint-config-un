import {useState} from 'preact/hooks';

export const NameInput = () => {
  const [name, setName] = useState('');
  return <input value={name} onChange={(event) => setName(event.currentTarget.value)} />;
};
