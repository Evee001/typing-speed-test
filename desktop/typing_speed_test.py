import tkinter as tk
import time
import random

# A pool of sample texts so repeated attempts don't always show the same passage
SAMPLE_TEXTS = [
    "The quick brown fox jumps over the lazy dog while the sun sets behind the mountains.",
    "Programming is the art of telling another human being what one wants the computer to do.",
    "Success is not final, failure is not fatal, it is the courage to continue that counts.",
    "The only way to do great work is to love what you do and never stop learning new things.",
    "Simplicity is the soul of efficiency, and clarity of thought leads to clarity of code.",
]


class TypingSpeedTest:
    def __init__(self, root):
        self.root = root
        self.root.title("Typing Speed Test")
        self.root.geometry("700x480")
        self.root.resizable(False, False)

        # ---- Shared state, lives on the instance so every method can see it ----
        self.start_time = None
        self.timer_running = False
        self.sample_text = ""

        self.build_widgets()
        self.new_test()

    def build_widgets(self):
        title = tk.Label(self.root, text="Typing Speed Test", font=("Arial", 20, "bold"))
        title.pack(pady=10)

        # The passage the user needs to retype
        self.sample_label = tk.Label(
            self.root, text="", wraplength=650, font=("Arial", 14),
            fg="#333", justify="left", bg="#f0f0f0", padx=10, pady=10
        )
        self.sample_label.pack(pady=10, padx=20, fill="x")

        self.timer_label = tk.Label(self.root, text="Time: 0.0s", font=("Arial", 12))
        self.timer_label.pack()

        # The user types here. <KeyPress> is what actually starts the timer.
        self.entry = tk.Text(self.root, height=6, width=70, font=("Arial", 12), wrap="word")
        self.entry.pack(pady=10)
        self.entry.bind("<KeyPress>", self.on_key_press)

        btn_frame = tk.Frame(self.root)
        btn_frame.pack(pady=5)

        self.finish_btn = tk.Button(btn_frame, text="Finish", command=self.finish_test, state="disabled")
        self.finish_btn.grid(row=0, column=0, padx=5)

        self.reset_btn = tk.Button(btn_frame, text="New Test", command=self.new_test)
        self.reset_btn.grid(row=0, column=1, padx=5)

        self.result_label = tk.Label(self.root, text="", font=("Arial", 13, "bold"), fg="#006400")
        self.result_label.pack(pady=10)

    def new_test(self):
        """Reset all state and pick a fresh passage — used on launch and 'New Test'."""
        self.sample_text = random.choice(SAMPLE_TEXTS)
        self.sample_label.config(text=self.sample_text)

        self.entry.config(state="normal")
        self.entry.delete("1.0", tk.END)

        self.result_label.config(text="")
        self.timer_label.config(text="Time: 0.0s")
        self.finish_btn.config(state="disabled")

        self.start_time = None
        self.timer_running = False

    def on_key_press(self, event):
        """Starts the timer on the FIRST keystroke only — the guard below prevents
        every subsequent keystroke from resetting start_time."""
        if not self.timer_running:
            self.start_time = time.time()
            self.timer_running = True
            self.finish_btn.config(state="normal")
            self.update_timer()

    def update_timer(self):
        """Self-rescheduling callback — this is Tkinter's non-blocking way of
        doing 'run this repeatedly' without freezing the GUI with a real loop."""
        if self.timer_running:
            elapsed = time.time() - self.start_time
            self.timer_label.config(text=f"Time: {elapsed:.1f}s")
            self.root.after(100, self.update_timer)

    def finish_test(self):
        if not self.timer_running:
            return

        elapsed = time.time() - self.start_time
        self.timer_running = False

        typed_text = self.entry.get("1.0", tk.END).strip()

        # Lock the input so the recorded word count can't drift from what was timed
        self.entry.config(state="disabled")
        self.finish_btn.config(state="disabled")

        word_count = len(typed_text.split())
        minutes = elapsed / 60
        wpm = round(word_count / minutes) if minutes > 0 else 0

        accuracy = self.calculate_accuracy(self.sample_text, typed_text)

        self.result_label.config(
            text=f"Time: {elapsed:.1f}s   |   Words typed: {word_count}   |   WPM: {wpm}   |   Accuracy: {accuracy}%"
        )

    def calculate_accuracy(self, original, typed):
        """Word-by-word comparison. zip() naturally stops at the shorter list,
        so unfinished passages just don't get credit for the un-typed tail."""
        original_words = original.split()
        typed_words = typed.split()
        correct = sum(1 for o, t in zip(original_words, typed_words) if o == t)
        total = max(len(original_words), 1)
        return round((correct / total) * 100)


if __name__ == "__main__":
    root = tk.Tk()
    app = TypingSpeedTest(root)
    root.mainloop()