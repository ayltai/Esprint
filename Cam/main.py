import src.configs

from asyncio import gather, run

from espinecam.configs import ENVIRONMENT, IP_ADDRESS
from espinecam.device_controller import DeviceController
from espinecam.networks.wifi_manager import WiFiManager

from src.secrets import WIFI_PASSWORD, WIFI_SSID


async def main():
    # WiFiManager(WIFI_SSID, WIFI_PASSWORD, 0, IP_ADDRESS if ENVIRONMENT == 'esp32' else '192.168.68.101').setup()
    WiFiManager(WIFI_SSID, WIFI_PASSWORD).setup()

    controller = DeviceController()

    await controller.start(port=80 if ENVIRONMENT == 'esp32' else 5000)


run(main())
