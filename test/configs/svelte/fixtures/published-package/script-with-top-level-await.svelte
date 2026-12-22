<script>
  const response = await fetch('https://example.com/posts.json');
  const posts = await response.json();
</script>

<p>{posts.length}</p>
