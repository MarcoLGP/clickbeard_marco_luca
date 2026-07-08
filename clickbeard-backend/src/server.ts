import app from './app';

const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`🚀 ClickBeard server running on port ${PORT}`);
});
