
// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  borrowRequest,
  returnRequest,
  removeRequest,
} from "../api";
import { USER_ID } from "../user";
import type { Equipment } from "../types";
import "./EquipmentRow.css";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const queryClient = useQueryClient();
  const free = item.status === "available";

  const borrow = useMutation({
    mutationFn: () => borrowRequest(String(item.id), USER_ID),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const giveBack = useMutation({
    mutationFn: () => returnRequest(String(item.id)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const remove = useMutation({
    mutationFn: () => removeRequest(String(item.id)),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["items"] }),
  });

  const error =
    borrow.error?.message ??
    giveBack.error?.message ??
    remove.error?.message;

  const isPending =
    borrow.isPending || giveBack.isPending || remove.isPending;

  return (
    <li className={free ? "row free" : "row busy"}>
      {item.name} · {free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`}

      {free ? (
        <button
          type="button"
          onClick={() => borrow.mutate()}
          disabled={isPending}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          onClick={() => giveBack.mutate()}
          disabled={isPending}
        >
          คืน
        </button>
      )}

      <button
        type="button"
        onClick={() => remove.mutate()}
        disabled={isPending}
      >
        ลบ
      </button>

      {isPending && <span>กำลังดำเนินการ...</span>}

      {error && <span role="alert">{error}</span>}
    </li>
  );
}
