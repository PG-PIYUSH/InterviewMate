export async function POST(req: Request) {
  return new Response(
    JSON.stringify({ message: 'Signup API route is not used in this frontend deployment. Please use the backend signup endpoint directly.' }),
    {
      status: 501,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
