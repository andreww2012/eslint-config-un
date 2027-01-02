<script module>
  let counter = 0;
</script>

<script>
  export let size = 1;
  export let content = undefined;
  export let items = [];

  const id = `a-${++counter}`;

  const add = () => {
    items.push(size);
    items = items;
  };
</script>

<button {id} type="button" on:click={add}>{content} {items.length}</button>
