# Typing Speed Test

How fast do you really type? Type a passage and get your words per minute and accuracy, with live feedback on every character.

**Live demo:** https://typing-speed-test-enoch.vercel.app

## Features

- Timer starts on your first keystroke
- Each character turns green or red as you type, with a cursor showing your place
- Live time, WPM and accuracy; final result shows WPM, time, words typed and word accuracy
- Finishes automatically when you complete the passage; pasting is blocked

WPM uses the standard definition: correctly typed characters divided by 5, per minute.

## From desktop to browser

This started as a Python Tkinter app ([`desktop/typing_speed_test.py`](desktop/typing_speed_test.py)). I rebuilt it in plain HTML, CSS and JavaScript so anyone can try it without installing Python. Run the original with `python desktop/typing_speed_test.py`.
