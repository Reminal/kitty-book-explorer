เขียน test case 5 กรณีด้วยตัวเอง:

Case	                    Input	                Expected
ไม่มีชื่อหนังสือ	             |""	                |แสดง error
ชื่อสั้นเกินไป	               |"JS"	                |แสดง error
note สั้นเกินไป	                |"ดี"	                |แสดง error
ข้อมูลถูกต้อง	                |ชื่อ + note ยาวพอ	    |เพิ่มลง list
submit สองครั้ง	note สองรายการ	|list               |มีสองรายการ