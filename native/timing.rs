use std::io::{self, BufRead};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let fps: f64 = std::env::args()
        .nth(1)
        .ok_or("missing frame rate")?
        .parse()?;
    let budget = 1000.0 / fps;
    if fps <= 0.0 || !fps.is_finite() || !budget.is_finite() {
        return Err("invalid frame rate".into());
    }
    let (mut misses, mut longest, mut burst) = (0usize, 0usize, 0usize);
    let mut frames = Vec::new();
    let mut input = io::stdin().lock();
    let mut line = String::new();
    while input.read_line(&mut line)? != 0 {
        let ms: f64 = line.trim().parse()?;
        if !ms.is_finite() || ms <= 0.0 {
            return Err(format!("invalid frame at line {}", frames.len() + 1).into());
        }
        if ms > budget {
            misses += 1;
            burst += 1;
            longest = longest.max(burst);
        } else {
            burst = 0;
        }
        frames.push(ms);
        line.clear();
    }
    if frames.is_empty() {
        return Err("empty capture".into());
    }
    // Nearest rank, with partial selection instead of sorting a second array.
    let index = frames.len() - frames.len() / 20 - 1;
    let (_, p95, _) = frames.select_nth_unstable_by(index, f64::total_cmp);
    println!("{{\"budgetMs\":{budget},\"misses\":{misses},\"longest\":{longest},\"p95Ms\":{p95}}}");
    Ok(())
}
