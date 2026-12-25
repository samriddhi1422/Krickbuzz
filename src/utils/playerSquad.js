const squads = {
  india: [
    "Rohit Sharma",
    "Shubman Gill",
    "Virat Kohli",
    "Shreyas Iyer",
    "KL Rahul",
    "Hardik Pandya",
    "Ravindra Jadeja",
    "Axar Patel",
    "Kuldeep Yadav",
    "Jasprit Bumrah",
    "Mohammed Siraj"
  ],

  australia: [
    "Travis Head",
    "David Warner",
    "Steve Smith",
    "Marnus Labuschagne",
    "Glenn Maxwell",
    "Mitchell Marsh",
    "Alex Carey",
    "Pat Cummins",
    "Mitchell Starc",
    "Josh Hazlewood",
    "Adam Zampa"
  ],

  newzealand: [
    "Devon Conway",
    "Kane Williamson",
    "Rachin Ravindra",
    "Daryl Mitchell",
    "Glenn Phillips",
    "Mark Chapman",
    "Tom Latham",
    "Mitchell Santner",
    "Matt Henry",
    "Lockie Ferguson",
    "Tim Southee"
  ]
};

export const getSquad = (teamName) => {
  const key = teamName.toLowerCase().replace(/[\s_-]/g, "");

  return squads[key] || Array.from(
    { length: 11 },
    (_, i) => `${teamName} Player ${i + 1}`
  );
};