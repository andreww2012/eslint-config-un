export const List = ({items, ...props}) => (
  <ul>
    {items.map((item) => (
      <li {...props} key={item}>
        {item}
      </li>
    ))}
  </ul>
);
