export const EXERCISE_ATTRIBUTION = "yuhonas/free-exercise-db · Unlicense"

export type CatalogExercise = {
  id: string
  name: string
  category: string | null
  equipment: string | null
  level: string | null
  primary_muscles: string[]
  secondary_muscles: string[]
  instructions: string[]
  attribution: string
}

export const EXERCISES: CatalogExercise[] = [
  {
    "id": "Barbell_Bench_Press_-_Medium_Grip",
    "name": "Barbell Bench Press - Medium Grip",
    "category": "strength",
    "equipment": "barbell",
    "level": "beginner",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "shoulders",
      "triceps"
    ],
    "instructions": [
      "Lie back on a flat bench. Using a medium width grip (a grip that creates a 90-degree angle in the middle of the movement between the forearms and the upper arms), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
      "From the starting position, breathe in and begin coming down slowly until the bar touches your middle chest.",
      "After a brief pause, push the bar back to the starting position as you breathe out. Focus on pushing the bar using your chest muscles. Lock your arms and squeeze your chest in the contracted position at the top of the motion, hold for a second and then start coming down slowly again. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, place the bar back in the rack."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Dumbbell_Bench_Press",
    "name": "Dumbbell Bench Press",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "shoulders",
      "triceps"
    ],
    "instructions": [
      "Lie down on a flat bench with a dumbbell in each hand resting on top of your thighs. The palms of your hands will be facing each other.",
      "Then, using your thighs to help raise the dumbbells up, lift the dumbbells one at a time so that you can hold them in front of you at shoulder width.",
      "Once at shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. The dumbbells should be just to the sides of your chest, with your upper arm and forearm creating a 90 degree angle. Be sure to maintain full control of the dumbbells at all times. This will be your starting position.",
      "Then, as you breathe out, use your chest to push the dumbbells up. Lock your arms at the top of the lift and squeeze your chest, hold for a second and then begin coming down slowly. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
      "Repeat the movement for the prescribed amount of repetitions of your training program."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Pushups",
    "name": "Pushups",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "shoulders",
      "triceps"
    ],
    "instructions": [
      "Lie on the floor face down and place your hands about 36 inches apart while holding your torso up at arms length.",
      "Next, lower yourself downward until your chest almost touches the floor as you inhale.",
      "Now breathe out and press your upper body back up to the starting position while squeezing your chest.",
      "After a brief pause at the top contracted position, you can begin to lower yourself downward again for as many repetitions as needed."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Incline_Dumbbell_Press",
    "name": "Incline Dumbbell Press",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "shoulders",
      "triceps"
    ],
    "instructions": [
      "Lie back on an incline bench with a dumbbell in each hand atop your thighs. The palms of your hands will be facing each other.",
      "Then, using your thighs to help push the dumbbells up, lift the dumbbells one at a time so that you can hold them at shoulder width.",
      "Once you have the dumbbells raised to shoulder width, rotate your wrists forward so that the palms of your hands are facing away from you. This will be your starting position.",
      "Be sure to keep full control of the dumbbells at all times. Then breathe out and push the dumbbells up with your chest.",
      "Lock your arms at the top, hold for a second, and then start slowly lowering the weight. Tip Ideally, lowering the weights should take about twice as long as raising them.",
      "Repeat the movement for the prescribed amount of repetitions.",
      "When you are done, place the dumbbells back on your thighs and then on the floor. This is the safest manner to release the dumbbells."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Incline_Push-Up",
    "name": "Incline Push-Up",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "chest"
    ],
    "secondary_muscles": [
      "shoulders",
      "triceps"
    ],
    "instructions": [
      "Stand facing bench or sturdy elevated platform. Place hands on edge of bench or platform, slightly wider than shoulder width.",
      "Position forefoot back from bench or platform with arms and body straight. Arms should be perpendicular to body. Keeping body straight, lower chest to edge of box or platform by bending arms.",
      "Push body up until arms are extended. Repeat."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Bent_Over_Barbell_Row",
    "name": "Bent Over Barbell Row",
    "category": "strength",
    "equipment": "barbell",
    "level": "beginner",
    "primary_muscles": [
      "middle back"
    ],
    "secondary_muscles": [
      "biceps",
      "lats",
      "shoulders"
    ],
    "instructions": [
      "Holding a barbell with a pronated grip (palms facing down), bend your knees slightly and bring your torso forward, by bending at the waist, while keeping the back straight until it is almost parallel to the floor. Tip: Make sure that you keep the head up. The barbell should hang directly in front of you as your arms hang perpendicular to the floor and your torso. This is your starting position.",
      "Now, while keeping the torso stationary, breathe out and lift the barbell to you. Keep the elbows close to the body and only use the forearms to hold the weight. At the top contracted position, squeeze the back muscles and hold for a brief pause.",
      "Then inhale and slowly lower the barbell back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "One-Arm_Dumbbell_Row",
    "name": "One-Arm Dumbbell Row",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "middle back"
    ],
    "secondary_muscles": [
      "biceps",
      "lats",
      "shoulders"
    ],
    "instructions": [
      "Choose a flat bench and place a dumbbell on each side of it.",
      "Place the right leg on top of the end of the bench, bend your torso forward from the waist until your upper body is parallel to the floor, and place your right hand on the other end of the bench for support.",
      "Use the left hand to pick up the dumbbell on the floor and hold the weight while keeping your lower back straight. The palm of the hand should be facing your torso. This will be your starting position.",
      "Pull the resistance straight up to the side of your chest, keeping your upper arm close to your side and keeping the torso stationary. Breathe out as you perform this step. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. Also, make sure that the force is performed with the back muscles and not the arms. Finally, the upper torso should remain stationary and only the arms should move. The forearms should do no other work except for holding the dumbbell; therefore do not try to pull the dumbbell up using the forearms.",
      "Lower the resistance straight down to the starting position. Breathe in as you perform this step.",
      "Repeat the movement for the specified amount of repetitions.",
      "Switch sides and repeat again with the other arm."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Inverted_Row",
    "name": "Inverted Row",
    "category": "strength",
    "equipment": null,
    "level": "beginner",
    "primary_muscles": [
      "middle back"
    ],
    "secondary_muscles": [
      "lats"
    ],
    "instructions": [
      "Position a bar in a rack to about waist height. You can also use a smith machine.",
      "Take a wider than shoulder width grip on the bar and position yourself hanging underneath the bar. Your body should be straight with your heels on the ground with your arms fully extended. This will be your starting position.",
      "Begin by flexing the elbow, pulling your chest towards the bar. Retract your shoulder blades as you perform the movement.",
      "Pause at the top of the motion, and return yourself to the start position.",
      "Repeat for the desired number of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Pullups",
    "name": "Pullups",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps",
      "middle back"
    ],
    "instructions": [
      "Grab the pull-up bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than your shoulder width. For a medium grip, your hands need to be spaced out at a distance equal to your shoulder width and for a close grip at a distance smaller than your shoulder width.",
      "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
      "Pull your torso up until the bar touches your upper chest by drawing the shoulders and the upper arms down and back. Exhale as you perform this portion of the movement. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. The upper torso should remain stationary as it moves through space and only the arms should move. The forearms should do no other work other than hold the bar.",
      "After a second on the contracted position, start to inhale and slowly lower your torso back to the starting position when your arms are fully extended and the lats are fully stretched.",
      "Repeat this motion for the prescribed amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Chin-Up",
    "name": "Chin-Up",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps",
      "forearms",
      "middle back"
    ],
    "instructions": [
      "Grab the pull-up bar with the palms facing your torso and a grip closer than the shoulder width.",
      "As you have both arms extended in front of you holding the bar at the chosen grip width, keep your torso as straight as possible while creating a curvature on your lower back and sticking your chest out. This is your starting position. Tip: Keeping the torso as straight as possible maximizes biceps stimulation while minimizing back involvement.",
      "As you breathe out, pull your torso up until your head is around the level of the pull-up bar. Concentrate on using the biceps muscles in order to perform the movement. Keep the elbows close to your body. Tip: The upper torso should remain stationary as it moves through space and only the arms should move. The forearms should do no other work other than hold the bar.",
      "After a second of squeezing the biceps in the contracted position, slowly lower your torso back to the starting position; when your arms are fully extended. Breathe in as you perform this portion of the movement.",
      "Repeat this motion for the prescribed amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Full_Range-Of-Motion_Lat_Pulldown",
    "name": "Full Range-Of-Motion Lat Pulldown",
    "category": "strength",
    "equipment": "cable",
    "level": "intermediate",
    "primary_muscles": [
      "lats"
    ],
    "secondary_muscles": [
      "biceps",
      "middle back",
      "shoulders"
    ],
    "instructions": [
      "Either standing or seated on a high bench, grasp two stirrup cables that are attached to the high pulleys. Grab with the opposing hand so your arms are crisscrossed about you and your palms are facing forward.",
      "Keeping your chest up and maintaining a slight arch in your lower back, pull the handles down as if you were doing a regular pulldown. The range of motion will be more of an arc. During the movement, rotate your hands so that in the bottom position your palms face each other rather than forward. Return slowly to the starting position and repeat."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Seated_Cable_Rows",
    "name": "Seated Cable Rows",
    "category": "strength",
    "equipment": "cable",
    "level": "beginner",
    "primary_muscles": [
      "middle back"
    ],
    "secondary_muscles": [
      "biceps",
      "lats",
      "shoulders"
    ],
    "instructions": [
      "For this exercise you will need access to a low pulley row machine with a V-bar. Note: The V-bar will enable you to have a neutral grip where the palms of your hands face each other. To get into the starting position, first sit down on the machine and place your feet on the front platform or crossbar provided making sure that your knees are slightly bent and not locked.",
      "Lean over as you keep the natural alignment of your back and grab the V-bar handles.",
      "With your arms extended pull back until your torso is at a 90-degree angle from your legs. Your back should be slightly arched and your chest should be sticking out. You should be feeling a nice stretch on your lats as you hold the bar in front of you. This is the starting position of the exercise.",
      "Keeping the torso stationary, pull the handles back towards your torso while keeping the arms close to it until you touch the abdominals. Breathe out as you perform that movement. At that point you should be squeezing your back muscles hard. Hold that contraction for a second and slowly go back to the original position while breathing in.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Barbell_Squat",
    "name": "Barbell Squat",
    "category": "strength",
    "equipment": "barbell",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "hamstrings",
      "lower back"
    ],
    "instructions": [
      "This exercise is best performed inside a squat rack for safety purposes. To begin, first set the bar on a rack to just below shoulder level. Once the correct height is chosen and the bar is loaded, step under the bar and place the back of your shoulders (slightly below the neck) across it.",
      "Hold on to the bar using both arms at each side and lift it off the rack by first pushing with your legs and at the same time straightening your torso.",
      "Step away from the rack and position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head up at all times and also maintain a straight back. This will be your starting position. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances discussed in the foot stances section).",
      "Begin to slowly lower the bar by bending the knees and hips as you maintain a straight posture with the head up. Continue down until the angle between the upper leg and the calves becomes slightly less than 90-degrees. Inhale as you perform this portion of the movement. Tip: If you performed the exercise correctly, the front of the knees should make an imaginary straight line with the toes that is perpendicular to the front. If your knees are past that imaginary line (if they are past your toes) then you are placing undue stress on the knee and the exercise has been performed incorrectly.",
      "Begin to raise the bar as you exhale by pushing the floor with the heel of your foot as you straighten the legs again and go back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Goblet_Squat",
    "name": "Goblet Squat",
    "category": "strength",
    "equipment": "kettlebells",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "hamstrings",
      "shoulders"
    ],
    "instructions": [
      "Stand holding a light kettlebell by the horns close to your chest. This will be your starting position.",
      "Squat down between your legs until your hamstrings are on your calves. Keep your chest and head up and your back straight.",
      "At the bottom position, pause and use your elbows to push your knees out. Return to the starting position, and repeat for 10-20 repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Bodyweight_Squat",
    "name": "Bodyweight Squat",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "glutes",
      "hamstrings"
    ],
    "instructions": [
      "Stand with your feet shoulder width apart. You can place your hands behind your head. This will be your starting position.",
      "Begin the movement by flexing your knees and hips, sitting back with your hips.",
      "Continue down to full depth if you are able,and quickly reverse the motion until you return to the starting position. As you squat, keep your head and chest up and push your knees out."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Front_Squat_Clean_Grip",
    "name": "Front Squat (Clean Grip)",
    "category": "strength",
    "equipment": "barbell",
    "level": "intermediate",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "abdominals",
      "glutes",
      "hamstrings"
    ],
    "instructions": [
      "To begin, first set the bar in a rack slightly below shoulder level. Rest the bar on top of the deltoids, pushing into the clavicles, and lightly touching the throat. Your hands should be in a clean grip, touching the bar only with your fingers to help keep it in position.",
      "Lift the bar off the rack by first pushing with your legs and at the same time straightening your torso. Step away from the rack and position your legs using a shoulder width medium stance with the toes slightly pointed out. Keep your head and elbows up at all times. This will be your starting position.",
      "Bend at the knees, sitting down between your legs. Continue down until your hamstrings are on your calves. Keep your knees aligned with your feet by consciously using your abductors to push your knees out as you squat.",
      "Begin to raise the bar as you exhale by pushing the floor mainly with the heel or middle of your foot as you straighten the legs again and return to the starting position."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Romanian_Deadlift",
    "name": "Romanian Deadlift",
    "category": "strength",
    "equipment": "barbell",
    "level": "intermediate",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "lower back"
    ],
    "instructions": [
      "Put a barbell in front of you on the ground and grab it using a pronated (palms facing down) grip that a little wider than shoulder width. Tip: Depending on the weight used, you may need wrist wraps to perform the exercise and also a raised platform in order to allow for better range of motion.",
      "Bend the knees slightly and keep the shins vertical, hips back and back straight. This will be your starting position.",
      "Keeping your back and arms completely straight at all times, use your hips to lift the bar as you exhale. Tip: The movement should not be fast but steady and under control.",
      "Once you are standing completely straight up, lower the bar by pushing the hips back, only slightly bending the knees, unlike when squatting. Tip: Take a deep breath at the start of the movement and keep your chest up. Hold your breath as you lower and exhale as you complete the movement.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Stiff-Legged_Dumbbell_Deadlift",
    "name": "Stiff-Legged Dumbbell Deadlift",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [
      "glutes",
      "lower back"
    ],
    "instructions": [
      "Grasp a couple of dumbbells holding them by your side at arm's length.",
      "Stand with your torso straight and your legs spaced using a shoulder width or narrower stance. The knees should be slightly bent. This is your starting position.",
      "Keeping the knees stationary, lower the dumbbells to over the top of your feet by bending at the waist while keeping your back straight. Keep moving forward as if you were going to pick something from the floor until you feel a stretch on the hamstrings. Exhale as you perform this movement",
      "Start bringing your torso up straight again by extending your hips and waist until you are back at the starting position. Inhale as you perform this movement.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Barbell_Walking_Lunge",
    "name": "Barbell Walking Lunge",
    "category": "strength",
    "equipment": "barbell",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "instructions": [
      "Begin standing with your feet shoulder width apart and a barbell across your upper back.",
      "Step forward with one leg, flexing the knees to drop your hips. Descend until your rear knee nearly touches the ground. Your posture should remain upright, and your front knee should stay above the front foot.",
      "Drive through the heel of your lead foot and extend both knees to raise yourself back up.",
      "Step forward with your rear foot, repeating the lunge on the opposite leg."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Dumbbell_Lunges",
    "name": "Dumbbell Lunges",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "instructions": [
      "Stand with your torso upright holding two dumbbells in your hands by your sides. This will be your starting position.",
      "Step forward with your right leg around 2 feet or so from the foot being left stationary behind and lower your upper body down, while keeping the torso upright and maintaining balance. Inhale as you go down. Note: As in the other exercises, do not allow your knee to go forward beyond your toes as you come down, as this will put undue stress on the knee joint. Make sure that you keep your front shin perpendicular to the ground.",
      "Using mainly the heel of your foot, push up and go back to the starting position as you exhale.",
      "Repeat the movement for the recommended amount of repetitions and then perform with the left leg."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Barbell_Hip_Thrust",
    "name": "Barbell Hip Thrust",
    "category": "powerlifting",
    "equipment": "barbell",
    "level": "intermediate",
    "primary_muscles": [
      "glutes"
    ],
    "secondary_muscles": [
      "calves",
      "hamstrings"
    ],
    "instructions": [
      "Begin seated on the ground with a bench directly behind you. Have a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise.",
      "Roll the bar so that it is directly above your hips, and lean back against the bench so that your shoulder blades are near the top of it.",
      "Begin the movement by driving through your feet, extending your hips vertically through the bar. Your weight should be supported by your shoulder blades and your feet. Extend as far as possible, then reverse the motion to return to the starting position."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Butt_Lift_Bridge",
    "name": "Butt Lift (Bridge)",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "glutes"
    ],
    "secondary_muscles": [
      "hamstrings"
    ],
    "instructions": [
      "Lie flat on the floor on your back with the hands by your side and your knees bent. Your feet should be placed around shoulder width. This will be your starting position.",
      "Pushing mainly with your heels, lift your hips off the floor while keeping your back straight. Breathe out as you perform this part of the motion and hold at the top for a second.",
      "Slowly go back to the starting position as you breathe in."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Leg_Press",
    "name": "Leg Press",
    "category": "strength",
    "equipment": "machine",
    "level": "beginner",
    "primary_muscles": [
      "quadriceps"
    ],
    "secondary_muscles": [
      "calves",
      "glutes",
      "hamstrings"
    ],
    "instructions": [
      "Using a leg press machine, sit down on the machine and place your legs on the platform directly in front of you at a medium (shoulder width) foot stance. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances described in the foot positioning section).",
      "Lower the safety bars holding the weighted platform in place and press the platform all the way up until your legs are fully extended in front of you. Tip: Make sure that you do not lock your knees. Your torso and the legs should make a perfect 90-degree angle. This will be your starting position.",
      "As you inhale, slowly lower the platform until your upper and lower legs make a 90-degree angle.",
      "Pushing mainly with the heels of your feet and using the quadriceps go back to the starting position as you exhale.",
      "Repeat for the recommended amount of repetitions and ensure to lock the safety pins properly once you are done. You do not want that platform falling on you fully loaded."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Lying_Leg_Curls",
    "name": "Lying Leg Curls",
    "category": "strength",
    "equipment": "machine",
    "level": "beginner",
    "primary_muscles": [
      "hamstrings"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Adjust the machine lever to fit your height and lie face down on the leg curl machine with the pad of the lever on the back of your legs (just a few inches under the calves). Tip: Preferably use a leg curl machine that is angled as opposed to flat since an angled position is more favorable for hamstrings recruitment.",
      "Keeping the torso flat on the bench, ensure your legs are fully stretched and grab the side handles of the machine. Position your toes straight (or you can also use any of the other two stances described on the foot positioning section). This will be your starting position.",
      "As you exhale, curl your legs up as far as possible without lifting the upper legs from the pad. Once you hit the fully contracted position, hold it for a second.",
      "As you inhale, bring the legs back to the initial position. Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Seated_Calf_Raise",
    "name": "Seated Calf Raise",
    "category": "strength",
    "equipment": "machine",
    "level": "beginner",
    "primary_muscles": [
      "calves"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Sit on the machine and place your toes on the lower portion of the platform provided with the heels extending off. Choose the toe positioning of your choice (forward, in, or out) as per the beginning of this chapter.",
      "Place your lower thighs under the lever pad, which will need to be adjusted according to the height of your thighs. Now place your hands on top of the lever pad in order to prevent it from slipping forward.",
      "Lift the lever slightly by pushing your heels up and release the safety bar. This will be your starting position.",
      "Slowly lower your heels by bending at the ankles until the calves are fully stretched. Inhale as you perform this movement.",
      "Raise the heels by extending the ankles as high as possible as you contract the calves and breathe out. Hold the top contraction for a second.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Calf_Raise_On_A_Dumbbell",
    "name": "Calf Raise On A Dumbbell",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "intermediate",
    "primary_muscles": [
      "calves"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Hang on to a sturdy object for balance and stand on a dumbbell handle, preferably one with round plates so that it rolls as in this manner you have to work harder to stabilize yourself; thus increasing the effectiveness of the exercise.",
      "Now roll your foot slightly forward so that you can get a nice stretch of the calf. This will be your starting position.",
      "Lift the calf as you roll your foot over the top of the handle so that you get a full extension. Exhale during the execution of this movement. Contract the calf hard at the top and hold for a second. Tip: As you come up, roll the dumbbell slightly backward.",
      "Now inhale as you roll the dumbbell slightly forward as you come down to get a better stretch.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Barbell_Shoulder_Press",
    "name": "Barbell Shoulder Press",
    "category": "strength",
    "equipment": "barbell",
    "level": "intermediate",
    "primary_muscles": [
      "shoulders"
    ],
    "secondary_muscles": [
      "chest",
      "triceps"
    ],
    "instructions": [
      "Sit on a bench with back support in a squat rack. Position a barbell at a height that is just above your head. Grab the barbell with a pronated grip (palms facing forward).",
      "Once you pick up the barbell with the correct grip width, lift the bar up over your head by locking your arms. Hold at about shoulder level and slightly in front of your head. This is your starting position.",
      "Lower the bar down to the shoulders slowly as you inhale.",
      "Lift the bar back up to the starting position as you exhale.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Dumbbell_Shoulder_Press",
    "name": "Dumbbell Shoulder Press",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "intermediate",
    "primary_muscles": [
      "shoulders"
    ],
    "secondary_muscles": [
      "triceps"
    ],
    "instructions": [
      "While holding a dumbbell in each hand, sit on a military press bench or utility bench that has back support. Place the dumbbells upright on top of your thighs.",
      "Now raise the dumbbells to shoulder height one at a time using your thighs to help propel them up into position.",
      "Make sure to rotate your wrists so that the palms of your hands are facing forward. This is your starting position.",
      "Now, exhale and push the dumbbells upward until they touch at the top.",
      "Then, after a brief pause at the top contracted position, slowly lower the weights back down to the starting position while inhaling.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Side_Lateral_Raise",
    "name": "Side Lateral Raise",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "beginner",
    "primary_muscles": [
      "shoulders"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Pick a couple of dumbbells and stand with a straight torso and the dumbbells by your side at arms length with the palms of the hand facing you. This will be your starting position.",
      "While maintaining the torso in a stationary position (no swinging), lift the dumbbells to your side with a slight bend on the elbow and the hands slightly tilted forward as if pouring water in a glass. Continue to go up until you arms are parallel to the floor. Exhale as you execute this movement and pause for a second at the top.",
      "Lower the dumbbells back down slowly to the starting position as you inhale.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Face_Pull",
    "name": "Face Pull",
    "category": "strength",
    "equipment": "cable",
    "level": "intermediate",
    "primary_muscles": [
      "shoulders"
    ],
    "secondary_muscles": [
      "middle back"
    ],
    "instructions": [
      "Facing a high pulley with a rope or dual handles attached, pull the weight directly towards your face, separating your hands as you do so. Keep your upper arms parallel to the ground."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Barbell_Curl",
    "name": "Barbell Curl",
    "category": "strength",
    "equipment": "barbell",
    "level": "beginner",
    "primary_muscles": [
      "biceps"
    ],
    "secondary_muscles": [
      "forearms"
    ],
    "instructions": [
      "Stand up with your torso upright while holding a barbell at a shoulder-width grip. The palm of your hands should be facing forward and the elbows should be close to the torso. This will be your starting position.",
      "While holding the upper arms stationary, curl the weights forward while contracting the biceps as you breathe out. Tip: Only the forearms should move.",
      "Continue the movement until your biceps are fully contracted and the bar is at shoulder level. Hold the contracted position for a second and squeeze the biceps hard.",
      "Slowly begin to bring the bar back to starting position as your breathe in.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Dumbbell_One-Arm_Triceps_Extension",
    "name": "Dumbbell One-Arm Triceps Extension",
    "category": "strength",
    "equipment": "dumbbell",
    "level": "intermediate",
    "primary_muscles": [
      "triceps"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Grab a dumbbell and either sit on a military press bench or a utility bench that has a back support on it as you place the dumbbells upright on top of your thighs or stand up straight.",
      "Clean the dumbbell up to bring it to shoulder height and then extend the arm over your head so that the whole arm is perpendicular to the floor and next to your head. The dumbbell should be on top of you. The other hand can be kept fully extended to the side, by the waist, supporting the upper arm that has the dumbbell or grabbing a fixed surface.",
      "Rotate the wrist so that the palm of your hand is facing forward and the pinkie is facing the ceiling. This will be your starting position.",
      "Slowly lower the dumbbell behind your head as you hold the upper arm stationary. Inhale as you perform this movement and pause when your triceps are fully stretched.",
      "Return to the starting position by flexing your triceps as you breathe out. Tip: It is imperative that only the forearm moves. The upper arm should remain at all times stationary next to your head.",
      "Repeat for the recommended amount of repetitions and switch arms."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Bench_Dips",
    "name": "Bench Dips",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "triceps"
    ],
    "secondary_muscles": [
      "chest",
      "shoulders"
    ],
    "instructions": [
      "For this exercise you will need to place a bench behind your back. With the bench perpendicular to your body, and while looking away from it, hold on to the bench on its edge with the hands fully extended, separated at shoulder width. The legs will be extended forward, bent at the waist and perpendicular to your torso. This will be your starting position.",
      "Slowly lower your body as you inhale by bending at the elbows until you lower yourself far enough to where there is an angle slightly smaller than 90 degrees between the upper arm and the forearm. Tip: Keep the elbows as close as possible throughout the movement. Forearms should always be pointing down.",
      "Using your triceps to bring your torso up again, lift yourself back to the starting position.",
      "Repeat for the recommended amount of repetitions."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Plank",
    "name": "Plank",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "abdominals"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Get into a prone position on the floor, supporting your weight on your toes and your forearms. Your arms are bent and directly below the shoulder.",
      "Keep your body straight at all times, and hold this position as long as possible. To increase difficulty, an arm or leg can be raised."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  },
  {
    "id": "Dead_Bug",
    "name": "Dead Bug",
    "category": "strength",
    "equipment": "body only",
    "level": "beginner",
    "primary_muscles": [
      "abdominals"
    ],
    "secondary_muscles": [],
    "instructions": [
      "Begin lying on your back with your hands extended above you toward the ceiling.",
      "Bring your feet, knees, and hips up to 90 degrees.",
      "Exhale hard to bring your ribcage down and flatten your back onto the floor, rotating your pelvis up and squeezing your glutes. Hold this position throughout the movement. This will be your starting position.",
      "Initiate the exercise by extending one leg, straightening the knee and hip to bring the leg just above the ground.",
      "Maintain the position of your lumbar and pelvis as you perform the movement, as your back is going to want to arch.",
      "Stay tight and return the working leg to the starting position.",
      "Repeat on the opposite side, alternating until the set is complete."
    ],
    "attribution": "yuhonas/free-exercise-db · Unlicense"
  }
]

export function exerciseById(id: string): CatalogExercise | null {
  return EXERCISES.find((item) => item.id === id) ?? null
}
