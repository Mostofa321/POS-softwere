import type { ApiResponse } from '../types';

const BASE =
    'https://pos-software-with-my-sql-test.vercel.app/api/v1/purchase/get-purchase-single';

export async function fetchProductBySku(searchedSku: string): Promise<ApiResponse> {
    const token =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6NDEsIm5hbWUiOiJBbmFtdWwiLCJlbWFpbCI6Im1hbmFnZXJAZ21haWwuY29tIiwiYWRkcmVzcyI6IkN1cnJlbnQgQWRkcmVzcyIsInBob25lIjoiMDE3MjY1OTE2NjgiLCJyb2xlIjoiTUFOQUdFUiIsImF2YXRhciI6Imh0dHBzOi8vcmVzLmNsb3VkaW5hcnkuY29tL2Ryb3lqaXF3Zi9pbWFnZS91cGxvYWQvdjE2OTY4MDE4MjcvZG93bmxvYWRfZDZzOGJpLmpwZyIsImJyYW5jaCI6MjYsImJyYW5jaEluZm8iOnsiaWQiOjI2LCJicmFuY2hOYW1lIjoiTW90aWppbF9SQiIsImJyYW5jaExvY2F0aW9uIjoiTW90aWppbCIsImR1ZSI6MCwiYWRkcmVzcyI6Ik5hcmF5YW5nYW5qIiwicGhvbmUiOiIwMTcyNjU5MTY2NiIsImhvdGxpbmUiOiIwMTIzNDIxMzQxMiIsImVtYWlsIjoibWFuYWdlckBnbWFpbC5jb20iLCJvcGVuSG91cnMiOm51bGwsImNsb3NpbmdIb3VycyI6bnVsbCwic3RvY2tBZGp1c3RtZW50Ijp0cnVlLCJ0eXBlIjoiQnJhbmNoIn0sImlhdCI6MTc1NDgxNDE3NSwiZXhwIjoxNzU2MTEwMTc1fQ.gwXMSWq7W6ZLdaCodBduNCWOLC_yaXi17E7wQDGhkDo";

    const url = `${BASE}?search=${encodeURIComponent(searchedSku)}`;
    const res = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
        },
    });

    if (!res.ok) {
        throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
    }
    const json = (await res.json()) as ApiResponse;
    return json;
}
