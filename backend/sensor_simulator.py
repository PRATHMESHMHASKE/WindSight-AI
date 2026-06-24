import random
import time

from database import turbines

while True:

    sensor = {
        "temperature": random.randint(30,80),
        "vibration": round(random.uniform(1,6),2),
        "wind_speed": random.randint(10,30),
        "rpm": random.randint(1000,2000),
        "power_output": random.randint(200,500)
    }

    turbines.insert_one(sensor)

    print(sensor)

    time.sleep(5)