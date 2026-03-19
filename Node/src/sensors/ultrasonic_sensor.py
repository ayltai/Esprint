from asyncio import sleep
from machine import Pin, time_pulse_us
from time import sleep_us


class UltrasonicSensor:
    def __init__(self, trigger_pin: int, echo_pin: int, callback):
        self.trigger  = Pin(trigger_pin, Pin.OUT, 0)
        self.echo     = Pin(echo_pin, Pin.IN)
        self.callback = callback

    def get_distance(self) -> float | None:
        self.trigger.value(0)
        sleep_us(5)

        self.trigger.value(1)
        sleep_us(10)
        self.trigger.value(0)

        duration = time_pulse_us(self.echo, 1, 30000)

        if duration < 0:
            return None
        else:
            distance = (duration / 2) / 29.1

        return distance

    async def start(self):
        while True:
            distance = self.get_distance()
            if distance is not None:
                await self.callback(distance)

            await sleep(0.1)
